// SUPPLIED, BOTH COMPLETE. Same exact function: unsigned a+b+c+d, ten-bit result.
// Input accepted at E0. Chain result after E1; pipeline result after E2. II=1.
// No backpressure on these separate timing specimens; each valid input is accepted.
module lab11_arith_chain (
    input wire clk,rst,in_valid,input wire [7:0] a,b,c,d,
    output reg out_valid,output reg [9:0] sum
);
    reg [7:0] ar,br,cr,dr;reg v0;
    always @(posedge clk) begin
        if(rst) begin ar<=0;br<=0;cr<=0;dr<=0;v0<=0;out_valid<=0;sum<=0;end
        else begin
            ar<=a;br<=b;cr<=c;dr<=d;v0<=in_valid;
            sum<=(({2'b0,ar}+{2'b0,br})+{2'b0,cr})+{2'b0,dr};
            out_valid<=v0;
        end
    end
endmodule
module lab11_arith_pipe (
    input wire clk,rst,in_valid,input wire [7:0] a,b,c,d,
    output reg out_valid,output reg [9:0] sum
);
    reg [7:0] ar,br,cr,dr;reg [8:0] pair_ab,pair_cd;reg v0,v1;
    always @(posedge clk) begin
        if(rst) begin
            ar<=0;br<=0;cr<=0;dr<=0;pair_ab<=0;pair_cd<=0;
            v0<=0;v1<=0;out_valid<=0;sum<=0;
        end else begin
            ar<=a;br<=b;cr<=c;dr<=d;v0<=in_valid;
            pair_ab<={1'b0,ar}+{1'b0,br};pair_cd<={1'b0,cr}+{1'b0,dr};v1<=v0;
            sum<={1'b0,pair_ab}+{1'b0,pair_cd};out_valid<=v1;
        end
    end
endmodule
