// SUPPLIED button-driven producer. This adapter has its own pending request;
// the assessed lab11_core still contains exactly one output slot.
module lab11_top (
    input wire clk,input wire [15:0] sw,input wire [4:0] btn,
    output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp
);
    wire rst;reset_sync reset_input(.clk(clk),.raw(btn[0]),.rst(rst));
    wire level,submit;
    button_conditioner b(.clk(clk),.rst(rst),.raw(btn[1]),.level(level),.pulse(submit));
    reg ready_meta,consumer_ready;
    reg pending,overflow;reg [7:0] pending_data,received_count;
    wire in_ready,out_valid;wire [9:0] out_data;
    always @(posedge clk) begin
        if(rst) begin
            ready_meta<=0;consumer_ready<=0;pending<=0;pending_data<=0;
            overflow<=0;received_count<=0;
        end else begin
            ready_meta<=sw[15];consumer_ready<=ready_meta;
            if(pending&&in_ready) pending<=0;
            if(submit) begin
                if(!pending||in_ready) begin pending<=1;pending_data<=sw[7:0];end
                else overflow<=1;
            end
            if(out_valid&&consumer_ready) received_count<=received_count+1'b1;
        end
    end
    lab11_core core(.clk(clk),.rst(rst),.in_valid(pending),.in_ready(in_ready),
        .in_data(pending_data),.out_valid(out_valid),.out_ready(consumer_ready),.out_data(out_data));
    assign led={consumer_ready,3'b0,received_count,overflow,pending,in_ready,out_valid};
    hex_display display(.clk(clk),.rst(rst),.value({6'b0,out_data}),.seg(seg),.an(an),.dp(dp));
endmodule
