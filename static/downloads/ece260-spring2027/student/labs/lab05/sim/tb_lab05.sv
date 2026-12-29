`timescale 1ns/1ps
module tb_lab05;
    reg clk=0; always #5 clk=~clk;
    // Start unknown so the first driven request creates a combinational event.
    reg [3:0] req=4'hx,data0=0,data1=0,data2=0,data3=0;
    wire valid;
    wire [1:0] index;
    wire [3:0] selected;
    wire [6:0] segments;
    integer mask,v,ch,checks=0;
    reg [6:0] glyph[0:15];
    lab05_core dut(req,data0,data1,data2,data3,valid,index,selected,segments);
    task check;
        input [3:0] requests,d0,d1,d2,d3;
        integer j,winner;
        reg exp_valid;
        reg [3:0] exp_value;
        reg [6:0] exp_segments;
        begin
            winner=0; exp_valid=0;
            for(j=0;j<4;j=j+1)
                if(requests[j]) begin winner=j; exp_valid=1; end
            case(winner)
                0: exp_value=d0; 1: exp_value=d1;
                2: exp_value=d2; 3: exp_value=d3;
            endcase
            if(!exp_valid) exp_value=0;
            exp_segments=exp_valid ? glyph[exp_value] : 7'h7f;
            @(negedge clk); req=requests;data0=d0;data1=d1;data2=d2;data3=d3;
            @(posedge clk); #1;
            if(valid !== exp_valid || index !== winner[1:0] || selected !== exp_value || segments !== exp_segments)
                $fatal(1,"lab05 req=%b data=%h,%h,%h,%h expected v/i/d/seg=%b/%0d/%h/%b got=%b/%0d/%h/%b",requests,d0,d1,d2,d3,exp_valid,winner,exp_value,exp_segments,valid,index,selected,segments);
            checks=checks+1;
        end
    endtask
    initial begin
        // Independent literal glyph table, indexed by value.
        glyph[0]=7'h40; glyph[1]=7'h79; glyph[2]=7'h24; glyph[3]=7'h30;
        glyph[4]=7'h19; glyph[5]=7'h12; glyph[6]=7'h02; glyph[7]=7'h78;
        glyph[8]=7'h00; glyph[9]=7'h10; glyph[10]=7'h08; glyph[11]=7'h03;
        glyph[12]=7'h46; glyph[13]=7'h21; glyph[14]=7'h06; glyph[15]=7'h0e;
        for(mask=0;mask<16;mask=mask+1) check(mask,2,5,10,14);
        for(ch=0;ch<4;ch=ch+1)
            for(v=0;v<16;v=v+1) check(1<<ch,v,v,v,v);
        // Distinct rotating channel values expose swapped inputs and priority errors.
        for(mask=0;mask<16;mask=mask+1)
            for(v=0;v<16;v=v+1) check(mask,v,(v+3)&15,(v+7)&15,(v+11)&15);
        check(15,1,2,3,4); check(15,9,10,11,4); check(0,15,15,15,15);
        $display("lab05: %0d checks",checks);$display("PASS lab05");$finish;
    end
    initial begin #100000; $fatal(1,"lab05 watchdog expired"); end
endmodule
