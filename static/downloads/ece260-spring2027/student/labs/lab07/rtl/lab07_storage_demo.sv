// Supplied SIMULATION comparison only. This module is not in the board hierarchy.
module lab07_storage_demo(input wire clk,gate,d,output reg q_latch,q_ff);
    always @* begin
        if(gate) q_latch=d; // Intentional latch: no assignment when gate is low.
    end
    always @(posedge clk) q_ff<=d;
endmodule
