// SUPPLIED: a 1 MHz enable gives 256 us per period (3906.25 Hz PWM).
module lab09_top (
    input wire clk,input wire [15:0] sw,input wire [4:0] btn,
    output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp
);
    wire rst;
    reset_sync reset_input(.clk(clk),.raw(btn[0]),.rst(rst));
    reg [6:0] divider;
    wire ce=(divider==7'd99);
    reg [7:0] sample_meta,sample_stable;
    always @(posedge clk) begin
        if(rst) begin divider<=0;sample_meta<=0;sample_stable<=0;end
        else begin
            divider<=ce?7'd0:divider+1'b1;
            sample_meta<=sw[7:0];sample_stable<=sample_meta;
        end
    end
    wire pwm;wire [7:0] phase;wire [8:0] duty;
    lab09_core core(.clk(clk),.rst(rst),.ce(ce),.brightness(sample_stable),
        .pwm(pwm),.phase(phase),.active_duty(duty));
    assign led={phase[7:2],duty[8],sample_stable,pwm};
    hex_display display(.clk(clk),.rst(rst),.value({7'b0,duty}),.seg(seg),.an(an),.dp(dp));
endmodule
