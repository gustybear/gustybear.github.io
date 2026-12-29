// Student edits remain in this file, including the three small child modules.
module lab05_core(input wire [3:0] req,
    input wire [3:0] data0,data1,data2,data3,
    output wire valid,output wire [1:0] index,
    output wire [3:0] selected,output wire [6:0] segments);
    wire [3:0] mux_data;
    wire [6:0] decoded;
    // TODO: complete child modules and repair the two crossed mux inputs.
    lab05_priority encoder(.req(req),.valid(valid),.index(index));
    lab05_mux4 mux(.index(index),.data0(data0),.data1(data2),
                  .data2(data1),.data3(data3),.value(mux_data));
    assign selected=valid ? mux_data : 4'h0;
    lab05_hex_decoder decoder(.value(selected),.segments(decoded));
    assign segments=valid ? decoded : 7'b1111111;
endmodule

module lab05_priority(input wire [3:0] req,output wire valid,output wire [1:0] index);
    // TODO: highest numbered asserted request wins; define no-request outputs.
    assign valid=1'b0;
    assign index=2'b00;
endmodule

module lab05_mux4(input wire [1:0] index,input wire [3:0] data0,data1,data2,data3,
                 output wire [3:0] value);
    // TODO: select exactly one channel by index.
    assign value=4'h0;
endmodule

module lab05_hex_decoder(input wire [3:0] value,output wire [6:0] segments);
    // TODO: cover every hexadecimal value. Active-low {g,f,e,d,c,b,a}.
    assign segments=7'b1111111;
endmodule
