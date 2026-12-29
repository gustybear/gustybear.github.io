// SUPPLIED datapath skeleton. Acceptance E0; processing E1..E8; result/done after E8.
module lab10_core (
    input wire clk,rst,start,input wire [7:0] a,b,
    output wire busy,done,output reg [15:0] product,output reg [3:0] iteration
);
    reg [15:0] accumulator,shifted_a;
    reg [7:0] remaining_b;
    wire load,step;
    wire last_step=(iteration==4'd7);
    wire [15:0] next_accumulator;
    lab10_control control(.clk(clk),.rst(rst),.start(start),.last_step(last_step),
        .load(load),.step(step),.busy(busy),.done(done));
    lab10_accumulate update_sum(.accumulator(accumulator),.shifted_a(shifted_a),
        .bit_b(remaining_b[0]),.next_accumulator(next_accumulator));
    always @(posedge clk) begin
        if(rst) begin
            accumulator<=0;shifted_a<=0;remaining_b<=0;product<=0;iteration<=0;
        end else if(load) begin
            accumulator<=0;shifted_a<={8'b0,a};remaining_b<=b;iteration<=0;
        end else if(step) begin
            accumulator<=next_accumulator;
            shifted_a<=shifted_a<<1;
            remaining_b<=remaining_b>>1;
            iteration<=iteration+1'b1;
            if(last_step) product<=next_accumulator;
        end
    end
endmodule
