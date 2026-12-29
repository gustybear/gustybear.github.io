// STUDENT FILE: implement mapping, phase advance, and boundary-only duty update.
module lab09_core (
    input wire clk,rst,ce,
    input wire [7:0] brightness,
    output wire pwm,
    output reg [7:0] phase,
    output reg [8:0] active_duty
);
    wire [7:0] darkness=8'd255-brightness;
    wire [8:0] requested_duty;
    assign requested_duty=9'd0; // TODO: darkness 255 means 256; other values unchanged.
    always @(posedge clk) begin
        if(rst) begin phase<=8'd255;active_duty<=9'd0;end
        else if(ce) begin
            // TODO: advance one slot; only the 255 -> 0 boundary samples requested_duty.
            phase<=phase;
            active_duty<=active_duty;
        end
    end
    // TODO: use the 9-bit duty count so zero and 256 have exact endpoint behavior.
    assign pwm=1'b0;
endmodule
