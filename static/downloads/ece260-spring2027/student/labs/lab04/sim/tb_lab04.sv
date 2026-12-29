`timescale 1ns/1ps
module tb_lab04;
    reg clk=0;
    always #5 clk=~clk;
    reg [3:0] controls=0;
    reg fault=0;
    wire grant,alert,baseline_grant,baseline_alert;
    reg [1:0] truth[0:15];
    integer k,f,checks=0;
    lab04_core dut(controls,fault,grant,alert);
    lab04_redundant baseline(controls,fault,baseline_grant,baseline_alert);
    task check;
        input [3:0] c;
        input fault_value;
        reg [1:0] expected;
        begin
            @(negedge clk); controls=c; fault=fault_value;
            expected=fault_value ? 2'b10 : truth[c];
            @(posedge clk); #1;
            if ({alert,grant} !== expected)
                $fatal(1,"lab04 controls=%h fault=%b expected AG=%b got=%b",c,fault_value,expected,{alert,grant});
            if ({baseline_alert,baseline_grant} !== expected)
                $fatal(1,"lab04 supplied baseline failed independent table");
            checks=checks+1;
        end
    endtask
    initial begin
        // Literal table comes from the specification, not the DUT expression.
        truth[0]=0; truth[1]=0; truth[2]=1; truth[3]=0;
        truth[4]=0; truth[5]=1; truth[6]=3; truth[7]=3;
        truth[8]=2; truth[9]=2; truth[10]=2; truth[11]=2;
        truth[12]=2; truth[13]=2; truth[14]=2; truth[15]=2;
        for(f=0;f<2;f=f+1)
            for(k=0;k<16;k=k+1) check(k,f);
        // Assert and remove fault without changing otherwise-valid controls.
        check(4'h2,0); check(4'h2,1); check(4'h2,0);
        for(k=15;k>=0;k=k-1) check(k,0);
        $display("lab04: %0d checks",checks);$display("PASS lab04"); $finish;
    end
    initial begin #10000; $fatal(1,"lab04 watchdog expired"); end
endmodule
