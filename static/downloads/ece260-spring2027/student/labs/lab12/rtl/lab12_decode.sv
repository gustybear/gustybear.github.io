module lab12_decode(input wire [31:0] instruction,
 output reg regwrite,memread,memwrite,memtoreg,alusrc,branch,subtract,illegal,
 output reg [31:0] immediate);
wire [6:0] op=instruction[6:0];
wire [2:0] f3=instruction[14:12];
wire [6:0] f7=instruction[31:25];
always @* begin
 regwrite=0;memread=0;memwrite=0;memtoreg=0;alusrc=0;
 branch=0;subtract=0;illegal=1;immediate=0;
 case(op)
  7'h33: if(f3==0 && (f7==0 || f7==7'h20)) begin
   regwrite=1;subtract=(f7==7'h20);illegal=0;
  end
  7'h13: begin
   // TODO L12: implement only ADDI (funct3=000); keep other encodings illegal.
   // Replace the placeholder using the specification, not a copied test equation.
   illegal=1;
  end
  7'h03: if(f3==2) begin
   regwrite=1;memread=1;memtoreg=1;alusrc=1;illegal=0;
   immediate={{20{instruction[31]}},instruction[31:20]};
  end
  7'h23: if(f3==2) begin
   memwrite=1;alusrc=1;illegal=0;
   immediate={{20{instruction[31]}},instruction[31:25],instruction[11:7]};
  end
  7'h63: if(f3==0) begin
   branch=1;subtract=1;illegal=0;
   immediate={{19{instruction[31]}},instruction[31],instruction[7],
              instruction[30:25],instruction[11:8],1'b0};
  end
  default: begin end
 endcase
end
endmodule
