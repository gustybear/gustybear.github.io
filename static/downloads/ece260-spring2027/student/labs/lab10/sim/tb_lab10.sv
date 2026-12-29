`timescale 1ns/1ps
module tb_lab10;
    reg clk=0;always #5 clk=~clk;
    reg rst=1,start=0;reg [7:0] a=0,b=0;
    wire busy,done;wire [15:0] product;wire [3:0] iteration;
    lab10_core dut(.clk(clk),.rst(rst),.start(start),.a(a),.b(b),
        .busy(busy),.done(done),.product(product),.iteration(iteration));
    integer x,i,j;
    task cycle;
        input s;input [7:0] aa,bb;
        begin @(negedge clk);start=s;a=aa;b=bb;@(posedge clk);#1;end
    endtask
    task reset_engine;
        begin
            @(negedge clk);rst=1;start=1;a=255;b=255;
            @(posedge clk);#1;
            if(busy!==0||done!==0||product!==0||iteration!==0)
                $fatal(1,"reset must cancel work and override start");
            @(negedge clk);rst=0;start=0;
        end
    endtask
    task run_product;
        input integer aa,bb;input inject_busy_start;
        integer k,expected;reg [15:0] previous;
        begin
            expected=aa*bb;previous=product;
            cycle(1,aa,bb);
            if(busy!==1||done!==0||iteration!==0||product!==previous)
                $fatal(1,"acceptance E0 failed (student control TODO)");
            for(k=1;k<=8;k=k+1) begin
                // Change external operands: a transaction must use its captured operands.
                cycle(inject_busy_start&&(k==3||k==8),8'd231,8'd197);
                if(iteration!==k) $fatal(1,"iteration counter mismatch");
                if(k<8) begin
                    if(busy!==1||done!==0||product!==previous)
                        $fatal(1,"early completion or product changed before E8");
                end else if(busy!==0||done!==1||product!==expected)
                    $fatal(1,"E8 product %0d*%0d: expected %0d got %0d",aa,bb,expected,product);
            end
            cycle(0,0,0);
            if(done!==0||busy!==0||product!==expected) $fatal(1,"done is not one clock or idle product changed");
        end
    endtask
    initial begin
        reset_engine;
        run_product(0,0,0);run_product(1,1,0);run_product(255,255,1);
        run_product(13,11,1);run_product(128,128,0);run_product(170,85,1);
        for(x=0;x<256;x=x+1) begin run_product(x,0,0);run_product(x,255,1);end
        for(i=0;i<8;i=i+1) for(j=0;j<8;j=j+1) run_product(1<<i,1<<j,0);
        // Reset mid-computation must prevent any later stale completion.
        cycle(1,235,171);repeat(3)cycle(0,0,0);reset_engine;
        repeat(10)begin cycle(0,0,0);if(done||busy||product!==0)$fatal(1,"stale work after reset");end
        // A level held high is accepted again only on the next IDLE edge (E9).
        cycle(1,7,9);
        for(i=1;i<=8;i=i+1)cycle(1,7,9);
        if(!done||busy||product!==63)$fatal(1,"held-start first completion wrong");
        cycle(1,7,9);
        if(!busy||done||iteration!==0)$fatal(1,"held start must reaccept on E9, not E8");
        for(i=1;i<=8;i=i+1)cycle(0,0,0);
        if(!done||busy||product!==63)$fatal(1,"second accepted operation failed");
        cycle(0,0,0);
        // STUDENT TEST ADDITION: a non-symmetric pair such as 43*187, with
        // start attempted on the final busy edge; explain why it is ignored.
        $display("PASS lab10");$finish;
    end
    initial begin #200000; $fatal(1,"lab10 watchdog expired");end
endmodule
