module lab12_rom(input wire [31:0] pc, output reg [31:0] instruction);
always @* begin
 case(pc)
 32'd0: instruction=32'hff900093;
 32'd4: instruction=32'h00300113;
 32'd8: instruction=32'h002081b3;
 32'd12: instruction=32'h40110233;
 32'd16: instruction=32'h00302023;
 32'd20: instruction=32'h00002283;
 32'd24: instruction=32'h06300013;
 32'd28: instruction=32'h00328463;
 32'd32: instruction=32'h00202223;
 32'd36: instruction=32'h00220463;
 32'd40: instruction=32'h02a00313;
 32'd44: instruction=32'h00602423;
 32'd48: instruction=32'hffffffff;
 32'd52: instruction=32'h00202623;
 default: instruction=32'hffffffff;
 endcase
end
endmodule
