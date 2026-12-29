module lab07_core(input wire clk,rst,enable,capture_level,input wire [7:0] data,
    output reg [7:0] captured,output reg [3:0] event_count,output reg event_pulse);
    // TODO: add previous-level state and implement the synchronous contract.
    // Placeholder clears/holds zeros so the file compiles but verification fails.
    always @(posedge clk) begin
        if(rst) begin captured<=0;event_count<=0;event_pulse<=0;end
        else begin captured<=0;event_count<=0;event_pulse<=0;end
    end
endmodule
