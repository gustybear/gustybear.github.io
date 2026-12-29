// STUDENT FILE: one registered slot, no combinational data bypass.
module lab11_buffer (
    input wire clk,rst,
    input wire in_valid,output wire in_ready,input wire [9:0] in_data,
    output wire out_valid,input wire out_ready,output wire [9:0] out_data
);
    reg full;
    reg [9:0] stored;
    assign in_ready=1'b0; // TODO: reset-masked capacity/replace condition.
    assign out_valid=!rst&&full;
    assign out_data=stored;
    always @(posedge clk) begin
        if(rst) begin full<=0;stored<=0;end
        else begin
            // TODO: handle hold, removal, insertion, and simultaneous replacement.
            full<=full;
            stored<=stored;
        end
    end
endmodule
