module lab14_lookup #(parameter WAYS=1)(input wire [7:0] address,
 input wire valid0,valid1,input wire [3:0] tag0,tag1,
 input wire [127:0] line0,line1,
 output wire [1:0] set_index,output wire [3:0] address_tag,
 output wire hit,way,output wire [31:0] read_data);
// TODO L14: capacity=64 bytes, line=16 bytes, byte addresses=8 bits.
// WAYS=1 =>4 sets; WAYS=2 =>2 sets. Return zero data on a miss.
assign set_index=0;assign address_tag=0;assign hit=0;assign way=0;assign read_data=0;
endmodule
