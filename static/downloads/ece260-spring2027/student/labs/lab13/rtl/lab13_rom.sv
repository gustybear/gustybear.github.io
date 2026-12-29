module lab13_rom #(parameter PROGRAM=0)(input wire [31:0] pc,output reg [31:0] instruction);
always @* begin
 instruction=32'hffffffff;
 if(PROGRAM==0) begin case(pc)
 32'd0:instruction=32'h02000093;
 32'd4:instruction=32'h0000a283;
 32'd8:instruction=32'h00528333;
 32'd12:instruction=32'h0040a483;
 32'd16:instruction=32'h00900513;
 32'd20:instruction=32'h01100013;
 32'd24:instruction=32'h0000a003;
 32'd28:instruction=32'h00a005b3;
 32'd32:instruction=32'h0080a603;
 32'd36:instruction=32'h00c0a623;
 32'd40:instruction=32'h0040a683;
 32'd44:instruction=32'h0066a023;
 32'd48:instruction=32'h00100713;
 32'd52:instruction=32'h00270713;
 32'd56:instruction=32'h000707b3;
 32'd60:instruction=32'h00e78663;
 32'd64:instruction=32'h00a0aa23;
 32'd68:instruction=32'h0000a903;
 32'd72:instruction=32'h00a78463;
 32'd76:instruction=32'h0000aa03;
 32'd80:instruction=32'h001a0a93;
 32'd84:instruction=32'h0150ac23;
 32'd88:instruction=32'hffffffff;
 default:instruction=32'hffffffff;endcase end
 else begin case(pc)
 32'd0:instruction=32'h00100093;
 32'd4:instruction=32'h00200113;
 32'd8:instruction=32'h00300193;
 32'd12:instruction=32'h00400213;
 32'd16:instruction=32'h00500293;
 32'd20:instruction=32'h00600313;
 32'd24:instruction=32'h00700393;
 32'd28:instruction=32'h00800413;
 32'd32:instruction=32'h00900493;
 32'd36:instruction=32'h00a00513;
 32'd40:instruction=32'h00b00593;
 32'd44:instruction=32'h00c00613;
 32'd48:instruction=32'h00d00693;
 32'd52:instruction=32'h00e00713;
 32'd56:instruction=32'h00f00793;
 32'd60:instruction=32'h01000813;
 32'd64:instruction=32'h01100893;
 32'd68:instruction=32'h01200913;
 32'd72:instruction=32'h002089b3;
 32'd76:instruction=32'h05302023;
 32'd80:instruction=32'hffffffff;
 default:instruction=32'hffffffff;endcase end
end
endmodule
