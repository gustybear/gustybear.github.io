module lab05_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
                 output wire [15:0] led,output wire [6:0] seg,
                 output wire [3:0] an,output wire dp);
    wire rst;
    reset_sync reset_conditioner(.clk(clk),.raw(btn[0]),.rst(rst));
    wire valid;
    wire [1:0] index;
    wire [3:0] selected;
    wire [6:0] decoded,unused_segments;
    lab05_core dut(.req(sw[3:0]),.data0(4'h2),.data1(4'h5),.data2(4'hA),.data3(4'hE),
        .valid(valid),.index(index),.selected(selected),.segments(decoded));
    assign led={valid,5'b0,index,4'b0,selected};
    // Reuse supplied scanning; the student decoder owns the visible glyph.
    hex_display scan(.clk(clk),.rst(rst),.value(16'b0),
                     .seg(unused_segments),.an(an),.dp(dp));
    assign seg=(an==4'b1110) ? decoded : 7'b1111111;
endmodule
