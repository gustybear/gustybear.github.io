module lab10_top (
    input wire clk,input wire [15:0] sw,input wire [4:0] btn,
    output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp
);
    wire rst;
    reset_sync reset_input(.clk(clk),.raw(btn[0]),.rst(rst));
    wire start_level,start_pulse;
    button_conditioner button(.clk(clk),.rst(rst),.raw(btn[1]),.level(start_level),.pulse(start_pulse));
    wire busy,done;wire [15:0] product;wire [3:0] iteration;
    lab10_core core(.clk(clk),.rst(rst),.start(start_pulse),.a(sw[7:0]),.b(sw[15:8]),
        .busy(busy),.done(done),.product(product),.iteration(iteration));
    reg completed;
    always @(posedge clk) begin
        if(rst) completed<=0;
        else if(done) completed<=1;
        else if(start_pulse&&!busy) completed<=0;
    end
    assign led={busy,completed,10'b0,iteration};
    hex_display display(.clk(clk),.rst(rst),.value(product),.seg(seg),.an(an),.dp(dp));
endmodule
