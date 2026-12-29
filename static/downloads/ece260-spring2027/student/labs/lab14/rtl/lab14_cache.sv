// Read-only teaching model. Fixed backing-memory latency; no CPU, writes or coherency.
module lab14_cache #(parameter WAYS=1,parameter MISS_WAIT=3)(
 input wire clk,rst,req_valid,input wire [7:0] req_address,output wire req_ready,
 output reg rsp_valid,input wire rsp_ready,output reg [31:0] rsp_data,
 output reg rsp_hit,output reg [31:0] hits,misses,service_cycles,elapsed_cycles);
localparam IDLE=0,MISS=1,RESP=2;
reg [1:0] state;reg valid[0:3];reg [3:0] tags[0:3];reg [127:0] lines[0:3];
reg lru[0:1];wire [1:0] index;wire [3:0] atag;wire hit,way;wire [31:0] data;
wire [1:0] slot0=(WAYS==1)?index:{index[0],1'b0};
wire [1:0] slot1=(WAYS==1)?index:({index[0],1'b0}+2'd1);
lab14_lookup #(WAYS) lookup(req_address,valid[slot0],valid[slot1],tags[slot0],tags[slot1],
 lines[slot0],lines[slot1],index,atag,hit,way,data);
assign req_ready=(state==IDLE)&&!rst;
reg [7:0] miss_address;reg [1:0] victim,miss_set;reg [3:0] miss_tag;
integer remaining,i,j;
function [31:0] backing_word;
 input [7:0] byte_address;
 integer word_number;
 begin word_number=byte_address>>2;backing_word=3+17*word_number;end
endfunction
always @(posedge clk) begin
 if(rst) begin
  state<=IDLE;rsp_valid<=0;rsp_data<=0;rsp_hit<=0;
  hits<=0;misses<=0;service_cycles<=0;elapsed_cycles<=0;remaining<=0;
  miss_address<=0;victim<=0;miss_set<=0;miss_tag<=0;
  for(i=0;i<4;i=i+1) begin valid[i]<=0;tags[i]<=0;lines[i]<=0;end
  lru[0]<=0;lru[1]<=0;
 end else begin
  elapsed_cycles<=elapsed_cycles+1;
  case(state)
   IDLE:if(req_valid) begin
`ifndef SYNTHESIS
    if(req_address[1:0]!=0) $fatal(1,"unaligned cache request");
`endif
    service_cycles<=service_cycles+1;
    if(hit) begin
     hits<=hits+1;rsp_data<=data;rsp_hit<=1;rsp_valid<=1;state<=RESP;
     if(WAYS==2) lru[index[0]]<=!way;
    end else begin
     misses<=misses+1;miss_address<=req_address;miss_tag<=atag;miss_set<=index;
     if(WAYS==1) victim<=slot0;
     else if(!valid[slot0]) victim<=slot0;
     else if(!valid[slot1]) victim<=slot1;
     else victim<=lru[index[0]]?slot1:slot0;
     remaining<=MISS_WAIT;state<=MISS;
    end
   end
   MISS:begin
    service_cycles<=service_cycles+1;
    if(remaining>1) remaining<=remaining-1;
    else begin
     for(j=0;j<4;j=j+1) lines[victim][32*j+:32]<=backing_word({miss_address[7:4],4'b0}+4*j);
     tags[victim]<=miss_tag;valid[victim]<=1;
     if(WAYS==2) lru[miss_set[0]]<=!victim[0];
     rsp_data<=backing_word(miss_address);rsp_hit<=0;rsp_valid<=1;state<=RESP;
    end
   end
   RESP:if(rsp_ready) begin rsp_valid<=0;state<=IDLE;end
   default:state<=IDLE;
  endcase
 end
end
endmodule
