module lab13_decode(input wire [31:0] instruction,
 output reg rw,mr,mw,asrc,branch,subtract,illegal,uses_rs1,uses_rs2,
 output reg [31:0] immediate);
wire [6:0] op=instruction[6:0];wire [2:0] f3=instruction[14:12];wire [6:0] f7=instruction[31:25];
always @* begin
 rw=0;mr=0;mw=0;asrc=0;branch=0;subtract=0;illegal=1;uses_rs1=0;uses_rs2=0;immediate=0;
 case(op)
  7'h33:if(f3==0 && (f7==0 || f7==7'h20)) begin
   rw=1;subtract=(f7==7'h20);illegal=0;uses_rs1=1;uses_rs2=1;
  end
  7'h13:if(f3==0) begin
   rw=1;asrc=1;illegal=0;uses_rs1=1;immediate={{20{instruction[31]}},instruction[31:20]};
  end
  7'h03:if(f3==2) begin
   rw=1;mr=1;asrc=1;illegal=0;uses_rs1=1;immediate={{20{instruction[31]}},instruction[31:20]};
  end
  7'h23:if(f3==2) begin
   mw=1;asrc=1;illegal=0;uses_rs1=1;uses_rs2=1;
   immediate={{20{instruction[31]}},instruction[31:25],instruction[11:7]};
  end
  7'h63:if(f3==0) begin
   branch=1;illegal=0;uses_rs1=1;uses_rs2=1;
   immediate={{19{instruction[31]}},instruction[31],instruction[7],instruction[30:25],instruction[11:8],1'b0};
  end
 endcase
end
endmodule
