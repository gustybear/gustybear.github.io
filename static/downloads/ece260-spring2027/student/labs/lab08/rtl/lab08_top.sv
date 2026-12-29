// SUPPLIED Basys 3 wrapper. All registers use clk; divider produces an enable.
module lab08_top (
    input wire clk, input wire [15:0] sw, input wire [4:0] btn,
    output wire [15:0] led, output wire [6:0] seg,
    output wire [3:0] an, output wire dp
);
    wire rst;
    reset_sync reset_input(.clk(clk),.raw(btn[0]),.rst(rst));
    wire start_level,zero_level,one_level,p0,p1,p2;
    button_conditioner bstart(.clk(clk),.rst(rst),.raw(btn[1]),.level(start_level),.pulse(p0));
    button_conditioner bzero (.clk(clk),.rst(rst),.raw(btn[2]),.level(zero_level), .pulse(p1));
    button_conditioner bone  (.clk(clk),.rst(rst),.raw(btn[3]),.level(one_level),  .pulse(p2));
    reg [25:0] divider;
    wire show_tick=(divider==26'd49_999_999);
    always @(posedge clk) begin
        if (rst || show_tick) divider<=0;
        else divider<=divider+1'b1;
    end
    wire show_on,show_bit,accepting,won,lost,active;
    wire [1:0] index;
    wire [2:0] state_code;
    lab08_core core(.clk(clk),.rst(rst),.show_tick(show_tick),.start_level(start_level),
        .zero_level(zero_level),.one_level(one_level),.show_on(show_on),.show_bit(show_bit),
        .accepting(accepting),.won(won),.lost(lost),.active(active),
        .step_index(index),.state_code(state_code));
    assign led={4'b0,active,state_code,1'b0,index,lost,won,accepting,
                (show_on&&show_bit),(show_on&&!show_bit)};
    hex_display display(.clk(clk),.rst(rst),.value({8'b0,1'b0,state_code,2'b0,index}),
        .seg(seg),.an(an),.dp(dp));
endmodule
