// SUPPLIED arithmetic transform. Its maximum is 3*255+7=772 (ten bits).
module lab11_core (
    input wire clk,rst,input wire in_valid,output wire in_ready,
    input wire [7:0] in_data,output wire out_valid,input wire out_ready,
    output wire [9:0] out_data
);
    wire [9:0] extended={2'b0,in_data};
    wire [9:0] transformed=(extended<<1)+extended+10'd7;
    lab11_buffer buffer(.clk(clk),.rst(rst),.in_valid(in_valid),.in_ready(in_ready),
        .in_data(transformed),.out_valid(out_valid),.out_ready(out_ready),.out_data(out_data));
endmodule
