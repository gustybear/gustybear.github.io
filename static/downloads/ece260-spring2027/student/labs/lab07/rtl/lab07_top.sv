module lab07_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
                 output wire [15:0] led,output wire [6:0] seg,
                 output wire [3:0] an,output wire dp);
    wire rst;
    reset_sync reset_conditioner(.clk(clk),.raw(btn[0]),.rst(rst));
    wire level,unused_conditioner_pulse,event_pulse;
    wire [7:0] captured;
    wire [3:0] count;
    button_conditioner condition_button(.clk(clk),.rst(rst),.raw(btn[1]),
                                        .level(level),.pulse(unused_conditioner_pulse));
    lab07_core dut(.clk(clk),.rst(rst),.enable(sw[8]),.capture_level(level),
                   .data(sw[7:0]),.captured(captured),.event_count(count),.event_pulse(event_pulse));
    assign led={rst,sw[8],level,event_pulse,count,captured};
    hex_display display(.clk(clk),.rst(rst),.value({count,4'b0,captured}),.seg(seg),.an(an),.dp(dp));
endmodule
