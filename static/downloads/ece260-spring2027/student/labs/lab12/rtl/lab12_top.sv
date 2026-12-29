// Supplied optional board adapter. Complete the assessed TODOs before building.
// clk is the Basys 3 100 MHz oscillator; btn[0] resets/restarts the experiment.
module lab12_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
wire rst;reset_sync reset_input(.clk(clk),.raw(btn[0]),.rst(rst));
(* ASYNC_REG="TRUE" *) reg [2:0] select_meta=0,select_sync=0;
always @(posedge clk) begin select_meta<=sw[2:0];select_sync<=select_meta;end
wire [31:0] pc,instruction,cycles,retired;wire halted,illegal_stop;
lab12_cpu cpu(clk,rst,pc,instruction,halted,illegal_stop,cycles,retired);
reg [31:0] selected;
always @* case(select_sync[1:0])
  0:selected=pc;1:selected=instruction;2:selected=cycles;3:selected=retired;
endcase
assign led={14'b0,illegal_stop,halted};
wire [15:0] shown=select_sync[2]?selected[31:16]:selected[15:0];
hex_display display(clk,rst,shown,seg,an,dp);
endmodule
