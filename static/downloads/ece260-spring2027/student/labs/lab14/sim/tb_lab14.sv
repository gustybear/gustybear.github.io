`timescale 1ns/1ps
module tb_lab14;
reg clk=0,rst=1;always #5 clk=~clk;
reg req_valid=0,rsp_ready=0;reg [7:0] addr=0;
wire q0,q1,v0,v1,hit0,hit1;wire [31:0] d0,d1,h0,h1,m0,m1,s0,s1,e0,e1;
lab14_cache #(1,3) dm(clk,rst,req_valid,addr,q0,v0,rsp_ready,d0,hit0,h0,m0,s0,e0);
lab14_cache #(2,3) tw(clk,rst,req_valid,addr,q1,v1,rsp_ready,d1,hit1,h1,m1,s1,e1);
reg [7:0] trace[0:13];reg expected0[0:13],expected1[0:13];integer n,k,lat0,lat1;
reg [31:0] wanted,held0,held1;
reg [7:0] pa=8'h94;reg pv0=0,pv1=1;wire [1:0] pi;wire [3:0] pt;wire ph,pw;wire [31:0] pd;
lab14_lookup #(2) probe(pa,pv0,pv1,4'd4,4'd4,128'h0,
 128'h44444444333333332222222211111111,pi,pt,ph,pw,pd);
task transaction;
 input [7:0] a;input expected_dm,expected_tw;
 begin
  @(negedge clk);if(!q0||!q1) $fatal(1,"request presented without ready");
  addr=a;req_valid=1;rsp_ready=0;
  @(posedge clk);#1;
  lat0=v0?0:-1;lat1=v1?0:-1;k=0;
  @(negedge clk);req_valid=0;
  while(!(v0&&v1)&&k<10) begin
   @(posedge clk);#1;k=k+1;
   if(v0&&lat0<0) lat0=k;if(v1&&lat1<0) lat1=k;
  end
  if(!(v0&&v1)) $fatal(1,"response timeout");
  wanted=3+17*(a>>2);
  if(d0!==wanted||d1!==wanted) $fatal(1,"data address%h got DM%h 2way%h want%h",a,d0,d1,wanted);
  if(hit0!==expected_dm || hit1!==expected_tw) $fatal(1,"hit trace address%h DM%b expected%b two%b expected%b",a,hit0,expected_dm,hit1,expected_tw);
  if(lat0!==(expected_dm?0:3)||lat1!==(expected_tw?0:3)) $fatal(1,"fixed latency contract");
  held0=d0;held1=d1;
  repeat(2) begin @(posedge clk);#1;if(!v0||!v1||d0!==held0||d1!==held1) $fatal(1,"held response changed");end
  $display("addr=%h data=%0d DM_hit=%b latency=%0d two_hit=%b latency=%0d",a,wanted,hit0,lat0,hit1,lat1);
  @(negedge clk);rsp_ready=1;
  @(posedge clk);#1;if(v0||v1) $fatal(1,"response not consumed");
  @(negedge clk);rsp_ready=0;
 end
endtask
initial begin
 trace[0]=8'h00;trace[1]=8'h04;trace[2]=8'h00;trace[3]=8'h40;trace[4]=8'h00;trace[5]=8'h40;
 trace[6]=8'h10;trace[7]=8'h14;trace[8]=8'h50;trace[9]=8'h10;trace[10]=8'h80;trace[11]=8'h40;trace[12]=8'h80;trace[13]=8'h00;
 for(n=0;n<14;n=n+1) begin expected0[n]=0;expected1[n]=0;end
 expected0[1]=1;expected0[2]=1;expected0[7]=1;
 expected1[1]=1;expected1[2]=1;expected1[4]=1;expected1[5]=1;expected1[7]=1;expected1[9]=1;expected1[11]=1;expected1[12]=1;
 repeat(2) @(negedge clk);rst=0;
 #1;if(pi!==1||pt!==4||!ph||!pw||pd!==32'h22222222) $fatal(1,"lookup field/way/word selection");
 @(negedge clk);pv1=0;#1;if(ph||pd!==0) $fatal(1,"invalid matching tag must miss");
 for(n=0;n<14;n=n+1) transaction(trace[n],expected0[n],expected1[n]);
 if(h0!==3||m0!==11||s0!==47||h1!==8||m1!==6||s1!==32) $fatal(1,"hit/miss or measured service cycle counters");
 $display("DM hits=%0d misses=%0d service_cycles=%0d elapsed=%0d; 2way hits=%0d misses=%0d service_cycles=%0d elapsed=%0d",h0,m0,s0,e0,h1,m1,s1,e1);
 @(negedge clk);rst=1;@(negedge clk);rst=0;
 transaction(8'h00,0,0);
 if(h0!==0||h1!==0||m0!==1||m1!==1) $fatal(1,"reset must invalidate cache");
 $display("PASS lab14");$finish;
end
initial begin #20000;$fatal(1,"watchdog lab14");end
endmodule
