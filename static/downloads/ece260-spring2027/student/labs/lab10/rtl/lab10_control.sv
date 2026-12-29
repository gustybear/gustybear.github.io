// STUDENT FILE: finish the two-state control and one-clock completion pulse.
module lab10_control (
    input wire clk,rst,start,last_step,
    output wire load,step,busy,output reg done
);
    localparam IDLE=1'b0,RUN=1'b1;
    reg state;
    assign busy=(state==RUN);
    assign load=1'b0; // TODO: accept start only while idle and reset inactive.
    assign step=1'b0; // TODO: one iteration on each RUN clock, reset inactive.
    always @(posedge clk) begin
        if(rst) begin state<=IDLE;done<=0;end
        else begin
            done<=0;
            case(state)
                IDLE: begin /* TODO: begin a transaction when start is accepted. */ end
                RUN:  begin /* TODO: finish after the eighth processing step. */ end
                default:state<=IDLE;
            endcase
        end
    end
endmodule
