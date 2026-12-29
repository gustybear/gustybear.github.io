`timescale 1ns/1ps
module tb_lab06;
    reg clk=0;always #5 clk=~clk;
    reg [7:0] a=0,b=0;
    reg [1:0] op=0;
    wire [7:0] result;
    wire carry,overflow,zero;
    integer ai,bi,oi,checks=0;
    lab06_core dut(a,b,op,result,carry,overflow,zero);
    task check;
        input integer av,bv,operation;
        integer mathematical,signed_a,signed_b,signed_answer;
        reg [7:0] exp_result;
        reg exp_carry,exp_overflow,exp_zero;
        begin
            signed_a=(av>=128) ? av-256 : av;
            signed_b=(bv>=128) ? bv-256 : bv;
            mathematical=0;signed_answer=0;exp_carry=0;exp_overflow=0;
            case(operation)
                0: begin mathematical=av+bv;signed_answer=signed_a+signed_b;exp_carry=(mathematical>255);end
                1: begin mathematical=av-bv;signed_answer=signed_a-signed_b;exp_carry=(av>=bv);end
                2: mathematical=av&bv;
                3: mathematical=av^bv;
            endcase
            if(operation<2) exp_overflow=(signed_answer>127 || signed_answer< -128);
            exp_result=mathematical & 255;
            exp_zero=(exp_result==0);
            @(negedge clk);a=av;b=bv;op=operation;
            @(posedge clk);#1;
            if(result !== exp_result || carry !== exp_carry || overflow !== exp_overflow || zero !== exp_zero)
                $fatal(1,"lab06 A=%h B=%h op=%0d expected R/C/V/Z=%h/%b/%b/%b got=%h/%b/%b/%b",a,b,op,exp_result,exp_carry,exp_overflow,exp_zero,result,carry,overflow,zero);
            checks=checks+1;
        end
    endtask
    initial begin
        check(127,1,0);check(255,1,0);check(128,128,0);check(0,1,1);
        check(128,1,1);check(127,255,1);check(42,42,1);check(255,0,2);check(255,255,3);
        for(oi=0;oi<4;oi=oi+1)
            for(ai=0;ai<256;ai=ai+1)
                for(bi=0;bi<256;bi=bi+1) check(ai,bi,oi);
        $display("lab06: %0d checks",checks);$display("PASS lab06");$finish;
    end
    initial begin #4000000;$fatal(1,"lab06 watchdog expired");end
endmodule
