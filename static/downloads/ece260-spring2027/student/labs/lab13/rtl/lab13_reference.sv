// Independent instruction-step reference: no pipeline decoder, bypass or interlock.
module lab13_reference #(parameter PROGRAM=0)(input wire clk,rst,
 output reg halted,output reg [31:0] cycles,retired);
reg [31:0] regs[0:31],memory[0:63];reg [31:0] pc;
wire [31:0] ins;lab13_rom #(PROGRAM) rom(pc,ins);
integer i;reg [31:0] a,b,imm,address;reg valid_instruction;
always @(posedge clk) begin
 if(rst) begin
  halted<=0;cycles<=0;retired<=0;pc<=0;
  for(i=0;i<32;i=i+1) regs[i]<=0;
  for(i=0;i<64;i=i+1) memory[i]<=0;
  memory[8]<=9;memory[9]<=64;memory[10]<=3;memory[13]<=32'h13579bdf;
 end else if(!halted) begin
  cycles<=cycles+1;valid_instruction=1;
  a=(ins[19:15]==0)?0:regs[ins[19:15]];b=(ins[24:20]==0)?0:regs[ins[24:20]];
  pc<=pc+4;
  case(ins[6:0])
   7'h13:if(ins[14:12]==0) begin
    imm={{20{ins[31]}},ins[31:20]};
    if(ins[11:7]!=0) regs[ins[11:7]]<=a+imm;
   end else valid_instruction=0;
   7'h33:if(ins[14:12]==0 && (ins[31:25]==0 || ins[31:25]==7'h20)) begin
    if(ins[11:7]!=0) regs[ins[11:7]]<=ins[30]?(a-b):(a+b);
   end else valid_instruction=0;
   7'h03:if(ins[14:12]==2) begin
    imm={{20{ins[31]}},ins[31:20]};address=a+imm;
    if(ins[11:7]!=0) regs[ins[11:7]]<=memory[address[7:2]];
   end else valid_instruction=0;
   7'h23:if(ins[14:12]==2) begin
    imm={{20{ins[31]}},ins[31:25],ins[11:7]};address=a+imm;
    memory[address[7:2]]<=b;
   end else valid_instruction=0;
   7'h63:if(ins[14:12]==0) begin
    imm={{19{ins[31]}},ins[31],ins[7],ins[30:25],ins[11:8],1'b0};
    if(a==b) pc<=pc+imm;
   end else valid_instruction=0;
   default:valid_instruction=0;
  endcase
  if(valid_instruction) retired<=retired+1;
  else begin halted<=1;pc<=pc;end
 end
end
endmodule
