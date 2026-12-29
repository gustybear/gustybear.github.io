module lab06_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
                 output wire [15:0] led,output wire [6:0] seg,
                 output wire [3:0] an,output wire dp);
    wire rst;
    reset_sync reset_conditioner(.clk(clk),.raw(btn[0]),.rst(rst));
    wire [7:0] result;
    wire carry,overflow,zero;
    wire [1:0] op={btn[3],btn[1]};
    lab06_core dut(.a(sw[7:0]),.b(sw[15:8]),.op(op),
                  .result(result),.carry(carry),.overflow(overflow),.zero(zero));
    assign led={2'b0,op,1'b0,zero,overflow,carry,result};
    hex_display display(.clk(clk),.rst(rst),.value({8'b0,result}),.seg(seg),.an(an),.dp(dp));
endmodule
