`timescale 1ns/1ps
module tb_lab15;
reg clk=0,rst=1;always #5 clk=~clk;
reg si=0,pi=0,so=1,po=1;reg [31:0] sa=0,sb=0,pa=0,pb=0;
wire sr,pr,sv,pv;wire signed [17:0] sy,py;
lab15_serial serial(clk,rst,si,sr,sa,sb,sv,so,sy);
lab15_parallel parallel(clk,rst,pi,pr,pa,pb,pv,po,py);
reg signed [17:0] qs[0:255],qp[0:255];integer hs=0,ts=0,hp=0,tp=0,cycle=0;
integer last_s=-1,last_p=-1,phase=0,n,guard;
reg was_s=0,was_p=0;reg signed [17:0] held_s,held_p;
reg asi,api,aso,apo,sampled_rst,sampled_sv,sampled_pv;
reg signed [17:0] old_sy,old_py;reg [31:0] old_sa,old_sb,old_pa,old_pb;
function signed [17:0] reference;
 input [31:0] a,b;integer i,sum;reg signed [7:0] aa,bb;
 begin sum=0;for(i=0;i<4;i=i+1) begin aa=a[8*i+:8];bb=b[8*i+:8];sum=sum+aa*bb;end reference=sum;end
endfunction
function [31:0] av;
 input integer x;
 begin case(x)
 0:av=0;1:av=32'h80808080;2:av=32'h80808080;3:av=32'h0301fc02;4:av=32'h07000000;
 default:av=32'h81fe027f^(x*32'h01030507);endcase end
endfunction
function [31:0] bv;
 input integer x;
 begin case(x)
 0:bv=32'h7f800100;1:bv=32'h80808080;2:bv=32'h7f7f7f7f;3:bv=32'h020105fd;4:bv=32'hfd000000;
 default:bv=32'h7f02ff80^(x*32'h07050301);endcase end
endfunction
always @(negedge clk) begin
 if(phase==1) begin so=(cycle%11>=7);po=(cycle%9>=5);end
 else if(phase==2) begin so=0;po=0;end
 else begin so=1;po=1;end
end
// Capture edge events before NBA, compare after #1; all drivers change at negedge.
always @(posedge clk) begin
 sampled_rst=rst;asi=si&&sr&&!rst;api=pi&&pr&&!rst;aso=sv&&so&&!rst;apo=pv&&po&&!rst;
 sampled_sv=sv;sampled_pv=pv;old_sy=sy;old_py=py;
 old_sa=sa;old_sb=sb;old_pa=pa;old_pb=pb;
 #1;cycle=cycle+1;
 if(sampled_rst) begin
  hs=0;ts=0;hp=0;tp=0;was_s=0;was_p=0;last_s=-1;last_p=-1;
  if(sv||pv) $fatal(1,"reset must clear validity");
 end else begin
  if(was_s&&(!sampled_sv||old_sy!==held_s)) $fatal(1,"serial output changed while stalled");
  if(was_p&&(!sampled_pv||old_py!==held_p)) $fatal(1,"parallel output changed while stalled");
  if(aso) begin if(hs>=ts||old_sy!==qs[hs]) $fatal(1,"serial response missing/spurious/wrong got%0d",old_sy);hs=hs+1;end
  if(apo) begin if(hp>=tp||old_py!==qp[hp]) $fatal(1,"parallel response missing/spurious/wrong got%0d",old_py);hp=hp+1;end
  if(asi) begin
   qs[ts]=reference(old_sa,old_sb);ts=ts+1;
   if(phase==0&&last_s>=0&&cycle-last_s!=6) $fatal(1,"serial II expected6");last_s=cycle;
  end
  if(api) begin
   qp[tp]=reference(old_pa,old_pb);tp=tp+1;
   if(phase==0&&last_p>=0&&cycle-last_p!=1) $fatal(1,"parallel II expected1");last_p=cycle;
   if(!pv || py!==reference(old_pa,old_pb)) $fatal(1,"parallel acceptance-to-valid latency0");
  end
  if(sv&&!sampled_sv && cycle-last_s!=4) $fatal(1,"serial acceptance-to-valid latency4");
  if(ts-hs>1 || tp-hp>1) $fatal(1,"more than one outstanding vector");
  was_s=sampled_sv&&!so;was_p=sampled_pv&&!po;held_s=old_sy;held_p=old_py;
 end
end
task send_s;
 input [31:0] a,b;reg accepted;
 begin
  @(negedge clk);sa=a;sb=b;si=1;accepted=0;
  while(!accepted) begin @(posedge clk);accepted=sr&&!rst;#2;end
 end
endtask
task send_p;
 input [31:0] a,b;reg accepted;
 begin
  @(negedge clk);pa=a;pb=b;pi=1;accepted=0;
  while(!accepted) begin @(posedge clk);accepted=pr&&!rst;#2;end
 end
endtask
task drain;
 begin
  guard=0;
  while((hs!=ts||hp!=tp||sv||pv)&&guard<200) begin @(posedge clk);#2;guard=guard+1;end
  if(hs!=ts||hp!=tp||sv||pv) $fatal(1,"missing completion while draining");
 end
endtask
initial begin
 if(reference(32'h80808080,32'h80808080)!==18'sd65536 || reference(32'h80808080,32'h7f7f7f7f)!==-18'sd65024) $fatal(1,"independent extreme oracle");
 repeat(2) @(negedge clk);rst=0;
 fork
  begin for(integer j=0;j<6;j=j+1) send_s(av(j),bv(j));@(negedge clk);si=0;end
  begin for(integer j=0;j<6;j=j+1) send_p(av(j),bv(j));@(negedge clk);pi=0;end
 join
 drain();$display("always-ready:6 vectors each; serial latency4 II6; parallel latency0 II1");
 @(negedge clk);phase=1;
 fork
  begin for(integer j=6;j<22;j=j+1) send_s(av(j),bv(j));@(negedge clk);si=0;end
  begin for(integer j=6;j<22;j=j+1) send_p(av(j),bv(j));@(negedge clk);pi=0;end
 join
 drain();if(ts!=22||tp!=22||hs!=22||hp!=22) $fatal(1,"all transactions must complete exactly once");
 // Cancel one pending/held result in both engines. No old result may escape reset.
 @(negedge clk);phase=2;
 fork
  begin send_s(av(1),bv(1));@(negedge clk);si=0;end
  begin send_p(av(2),bv(2));@(negedge clk);pi=0;end
 join
 repeat(2) @(negedge clk);rst=1;
 repeat(2) @(negedge clk);rst=0;phase=3;
 fork
  begin send_s(av(4),bv(4));@(negedge clk);si=0;end
  begin send_p(av(4),bv(4));@(negedge clk);pi=0;end
 join
 drain();if(ts!=1||tp!=1||hs!=1||hp!=1) $fatal(1,"reset cancellation accounting");
 $display("PASS lab15");$finish;
end
initial begin #100000;$fatal(1,"watchdog lab15");end
endmodule
