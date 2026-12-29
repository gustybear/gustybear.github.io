// Student-owned combinational control logic. No clock or stored state.
module lab04_core(input wire [3:0] controls, input wire fault,
                  output wire grant, output wire alert);
    // TODO: derive simplified expressions and implement fault override.
    // These legal placeholders intentionally fail the supplied checker.
    assign grant = 1'b0;
    assign alert = 1'b0;
endmodule
