// STUDENT FILE: complete next-state/index logic. Keep the interface unchanged.
module lab08_controller (
    input wire clk, rst, show_tick, start_event,
    input wire zero_event, one_event, keys_both,
    output wire show_on, show_bit, accepting, won, lost, active,
    output wire [1:0] step_index,
    output wire [2:0] state_code
);
    localparam [2:0] IDLE=0, SHOW=1, GAP=2, INPUT_KEYS=3, WIN=4, LOSE=5;
    localparam [3:0] SEQUENCE=4'b1011; // MSB first: 1,0,1,1
    reg [2:0] state, next_state;
    reg [1:0] index, next_index;
    wire expected_bit = SEQUENCE[3-index];
    always @* begin
        next_state = state;
        next_index = index;
        case (state)
            IDLE:       begin /* TODO: accept a new start event. */ end
            SHOW:       begin /* TODO: end this visible symbol on show_tick. */ end
            GAP:        begin /* TODO: next symbol, or enter input after symbol 3. */ end
            INPUT_KEYS: begin /* TODO: validate one response; reject ambiguous input. */ end
            WIN, LOSE:  begin /* TODO: permit a fresh game on a new start event. */ end
            default:    begin next_state=IDLE; next_index=0; end
        endcase
    end
    always @(posedge clk) begin
        if (rst) begin state<=IDLE; index<=0; end
        else begin state<=next_state; index<=next_index; end
    end
    assign show_on = (state==SHOW);
    assign show_bit = show_on && expected_bit;
    assign accepting = (state==INPUT_KEYS);
    assign won = (state==WIN);
    assign lost = (state==LOSE);
    assign active = (state==SHOW)||(state==GAP)||(state==INPUT_KEYS);
    assign step_index = index;
    assign state_code = state;
endmodule
