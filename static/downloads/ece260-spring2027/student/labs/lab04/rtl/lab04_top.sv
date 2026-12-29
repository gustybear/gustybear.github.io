module lab04_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
                 output wire [15:0] led,output wire [6:0] seg,
                 output wire [3:0] an,output wire dp);
    wire rst;
    reset_sync reset_conditioner(.clk(clk),.raw(btn[0]),.rst(rst));
    wire grant,alert;
    lab04_core dut(.controls(sw[3:0]),.fault(sw[4]),.grant(grant),.alert(alert));
    assign led={13'b0,sw[4],alert,grant};
    hex_display display(.clk(clk),.rst(rst),
        .value({4'b0,3'b0,sw[4],sw[3:0],2'b0,alert,grant}),.seg(seg),.an(an),.dp(dp));
endmodule
