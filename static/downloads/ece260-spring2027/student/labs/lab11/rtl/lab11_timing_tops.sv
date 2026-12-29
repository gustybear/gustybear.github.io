// SUPPLIED matched board interfaces for separate synthesis/timing comparisons.
module lab11_timing_board #(parameter integer PIPELINED=0)(
    input wire clk,input wire [15:0] sw,input wire [4:0] btn,
    output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp
);
    wire rst;reset_sync r(.clk(clk),.raw(btn[0]),.rst(rst));
    wire load_level,load_pulse,run_level,run_pulse;
    button_conditioner bl(.clk(clk),.rst(rst),.raw(btn[1]),.level(load_level),.pulse(load_pulse));
    button_conditioner br(.clk(clk),.rst(rst),.raw(btn[2]),.level(run_level),.pulse(run_pulse));
    reg [7:0] a,b,c,d;
    reg stream_meta,stream;
    wire iv=run_pulse||stream;
    wire ov;wire [9:0] sum;
    reg [9:0] last_sum;reg [7:0] result_count;
    always @(posedge clk) begin
        if(rst) begin a<=0;b<=0;c<=0;d<=0;last_sum<=0;result_count<=0;stream_meta<=0;stream<=0;end
        else begin
            stream_meta<=sw[15];stream<=stream_meta;
            if(load_pulse) case(sw[9:8])
                0:a<=sw[7:0];1:b<=sw[7:0];2:c<=sw[7:0];3:d<=sw[7:0];
            endcase
            if(ov) begin last_sum<=sum;result_count<=result_count+1'b1;end
        end
    end
    generate if(PIPELINED) begin: g_pipe
        lab11_arith_pipe unit(.clk(clk),.rst(rst),.in_valid(iv),.a(a),.b(b),.c(c),.d(d),.out_valid(ov),.sum(sum));
    end else begin:g_chain
        lab11_arith_chain unit(.clk(clk),.rst(rst),.in_valid(iv),.a(a),.b(b),.c(c),.d(d),.out_valid(ov),.sum(sum));
    end endgenerate
    assign led={(PIPELINED!=0),5'b0,result_count,ov,iv};
    hex_display display(.clk(clk),.rst(rst),.value({6'b0,last_sum}),.seg(seg),.an(an),.dp(dp));
endmodule
module lab11_chain_top (
    input wire clk,input wire [15:0] sw,input wire [4:0] btn,
    output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp
);
    lab11_timing_board #(.PIPELINED(0)) board(.clk(clk),.sw(sw),.btn(btn),.led(led),.seg(seg),.an(an),.dp(dp));
endmodule
module lab11_pipe_top (
    input wire clk,input wire [15:0] sw,input wire [4:0] btn,
    output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp
);
    lab11_timing_board #(.PIPELINED(1)) board(.clk(clk),.sw(sw),.btn(btn),.led(led),.seg(seg),.an(an),.dp(dp));
endmodule
