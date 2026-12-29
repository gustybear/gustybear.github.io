// SUPPLIED: edge conversion and wiring; levels are synchronous and debounced.
module lab08_core (
    input wire clk, rst, show_tick, start_level, zero_level, one_level,
    output wire show_on, show_bit, accepting, won, lost, active,
    output wire [1:0] step_index,
    output wire [2:0] state_code
);
    reg start_previous, zero_previous, one_previous;
    wire start_event = start_level && !start_previous;
    wire zero_event = zero_level && !zero_previous;
    wire one_event = one_level && !one_previous;
    always @(posedge clk) begin
        if (rst) begin start_previous<=0; zero_previous<=0; one_previous<=0; end
        else begin
            start_previous<=start_level;
            zero_previous<=zero_level;
            one_previous<=one_level;
        end
    end
    lab08_controller controller (
        .clk(clk),.rst(rst),.show_tick(show_tick),.start_event(start_event),
        .zero_event(zero_event),.one_event(one_event),.keys_both(zero_level&&one_level),
        .show_on(show_on),.show_bit(show_bit),.accepting(accepting),.won(won),
        .lost(lost),.active(active),.step_index(step_index),.state_code(state_code)
    );
endmodule
