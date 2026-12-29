module lab13_pipeline #(parameter PROGRAM=0)(input wire clk,rst,
 output reg halted,output reg [31:0] cycles,retired,stalls,redirects);
reg [31:0] regs[0:31];reg [31:0] memory[0:63];
reg [31:0] pc;reg fetch_stop;
wire [31:0] fetched;lab13_rom #(PROGRAM) rom(pc,fetched);
reg id_valid;reg [31:0] id_pc,id_instruction;
wire [4:0] id_rs1=id_instruction[19:15],id_rs2=id_instruction[24:20],id_rd=id_instruction[11:7];
wire d_rw,d_mr,d_mw,d_asrc,d_br,d_sub,d_illegal,d_u1,d_u2;wire [31:0] d_imm;
lab13_decode decoder(id_instruction,d_rw,d_mr,d_mw,d_asrc,d_br,d_sub,d_illegal,d_u1,d_u2,d_imm);
reg ex_valid,ex_rw,ex_mr,ex_mw,ex_asrc,ex_br,ex_sub,ex_halt;
reg [31:0] ex_pc,ex_a,ex_b,ex_imm;reg [4:0] ex_rs1,ex_rs2,ex_rd;
reg xm_valid,xm_rw,xm_mr,xm_mw,xm_halt;
reg [31:0] xm_value,xm_store;reg [4:0] xm_rd;
reg wb_valid,wb_rw,wb_halt;reg [31:0] wb_value;reg [4:0] wb_rd;
wire [31:0] id_a=(id_rs1==0)?0:((wb_valid&&wb_rw&&wb_rd!=0&&wb_rd==id_rs1)?wb_value:regs[id_rs1]);
wire [31:0] id_b=(id_rs2==0)?0:((wb_valid&&wb_rw&&wb_rd!=0&&wb_rd==id_rs2)?wb_value:regs[id_rs2]);
// Explicit mux dependencies keep event-driven simulators sensitive to every producer.
wire [31:0] a=(ex_rs1==0)?0:
 (xm_valid&&xm_rw&&xm_rd!=0&&xm_rd==ex_rs1)?(xm_mr?ex_a:xm_value):
 (wb_valid&&wb_rw&&wb_rd!=0&&wb_rd==ex_rs1)?wb_value:ex_a;
wire [31:0] b=(ex_rs2==0)?0:
 (xm_valid&&xm_rw&&xm_rd!=0&&xm_rd==ex_rs2)?(xm_mr?ex_b:xm_value):
 (wb_valid&&wb_rw&&wb_rd!=0&&wb_rd==ex_rs2)?wb_value:ex_b;
wire [31:0] operand=ex_asrc?ex_imm:b;
wire [31:0] result=ex_sub?(a-operand):(a+operand);
wire redirect=ex_valid&&ex_br&&(a==b);
wire stop_ex=ex_valid&&ex_halt;
wire load_stall;
lab13_interlock interlock(id_valid,ex_valid,ex_mr,ex_rd,id_rs1,id_rs2,d_u1,d_u2,load_stall);
wire [31:0] mem_result=xm_mr?memory[xm_value[7:2]]:xm_value;
integer i;
always @(posedge clk) begin
 if(rst) begin
  halted<=0;cycles<=0;retired<=0;stalls<=0;redirects<=0;
  pc<=0;fetch_stop<=0;id_valid<=0;id_pc<=0;id_instruction<=0;
  ex_valid<=0;ex_rw<=0;ex_mr<=0;ex_mw<=0;ex_asrc<=0;ex_br<=0;ex_sub<=0;ex_halt<=0;
  ex_pc<=0;ex_a<=0;ex_b<=0;ex_imm<=0;ex_rs1<=0;ex_rs2<=0;ex_rd<=0;
  xm_valid<=0;xm_rw<=0;xm_mr<=0;xm_mw<=0;xm_halt<=0;xm_value<=0;xm_store<=0;xm_rd<=0;
  wb_valid<=0;wb_rw<=0;wb_halt<=0;wb_value<=0;wb_rd<=0;
  for(i=0;i<32;i=i+1) regs[i]<=0;
  for(i=0;i<64;i=i+1) memory[i]<=0;
  memory[8]<=9;memory[9]<=64;memory[10]<=3;memory[13]<=32'h13579bdf;
 end else if(!halted) begin
  cycles<=cycles+1;
  if(wb_valid) begin
   if(wb_halt) halted<=1;
   else begin
    retired<=retired+1;
    if(wb_rw&&wb_rd!=0) regs[wb_rd]<=wb_value;
   end
  end
  if(xm_valid&&xm_mw) begin
`ifndef SYNTHESIS
   if(xm_value[1:0]!=0 || xm_value>=256) $fatal(1,"teaching program invalid data address");
`endif
   memory[xm_value[7:2]]<=xm_store;
  end
`ifndef SYNTHESIS
  if(xm_valid&&xm_mr&&(xm_value[1:0]!=0 || xm_value>=256)) $fatal(1,"invalid load address");
`endif
  wb_valid<=xm_valid;wb_rw<=xm_rw;wb_halt<=xm_halt;wb_rd<=xm_rd;wb_value<=mem_result;
  xm_valid<=ex_valid;xm_rw<=ex_rw;xm_mr<=ex_mr;xm_mw<=ex_mw;xm_halt<=ex_halt;
  xm_value<=result;xm_store<=b;xm_rd<=ex_rd;
  if(stop_ex) begin fetch_stop<=1;id_valid<=0;ex_valid<=0;end
  else if(redirect) begin
   pc<=ex_pc+ex_imm;id_valid<=0;ex_valid<=0;redirects<=redirects+1;
  end else if(load_stall) begin
   ex_valid<=0;stalls<=stalls+1; // hold PC and IF/ID; older stages advance
  end else begin
   ex_valid<=id_valid;ex_pc<=id_pc;ex_a<=id_a;ex_b<=id_b;ex_imm<=d_imm;
   ex_rs1<=id_rs1;ex_rs2<=id_rs2;ex_rd<=id_rd;
   ex_rw<=d_rw;ex_mr<=d_mr;ex_mw<=d_mw;ex_asrc<=d_asrc;ex_br<=d_br;ex_sub<=d_sub;ex_halt<=d_illegal;
   id_valid<=!fetch_stop;id_pc<=pc;id_instruction<=fetched;
   if(!fetch_stop) pc<=pc+4;
  end
 end
end
endmodule
