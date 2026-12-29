`timescale 1ns/1ps
module tb_lab11;
    reg clk=0;always #5 clk=~clk;
    reg rst=1,iv=0,orr=0;reg [7:0] idata=0;
    wire ir,ov;wire [9:0] odata;
    lab11_core dut(.clk(clk),.rst(rst),.in_valid(iv),.in_ready(ir),.in_data(idata),
        .out_valid(ov),.out_ready(orr),.out_data(odata));
    integer expected[0:4095];integer head=0,tail=0,accepted_this=0;
    integer i,produced=0,consumed=0;
    reg old_valid;reg [9:0] old_data;
    reg pv=0;reg [7:0] pd=0;reg [15:0] lfsr=16'h1ace;
    // Separate complete arithmetic variants: no ready/valid buffer modification needed.
    reg av=0;reg [7:0] aa=0,ab=0,ac=0,ad=0;
    wire cv,pvout;wire [9:0] csum,psum;
    lab11_arith_chain chain(.clk(clk),.rst(rst),.in_valid(av),.a(aa),.b(ab),.c(ac),.d(ad),.out_valid(cv),.sum(csum));
    lab11_arith_pipe pipe_unit(.clk(clk),.rst(rst),.in_valid(av),.a(aa),.b(ab),.c(ac),.d(ad),.out_valid(pvout),.sum(psum));
    reg qv1=0,qv2=0;integer qs1=0,qs2=0,now_sum;
    task cycle;
        input valid_i;input [7:0] data_i;input ready_i,reset_i;
        begin
            @(negedge clk);iv=valid_i;idata=data_i;orr=ready_i;rst=reset_i;#1;
            accepted_this=0;old_valid=ov;old_data=odata;
            if(reset_i) begin
                if(ir!==0||ov!==0) $fatal(1,"reset must mask both transfer interfaces");
                head=0;tail=0;
            end else begin
                if(ov!==(tail!=head)) $fatal(1,"output valid disagrees with reference queue");
                if(ir!==((tail==head)||ready_i)) $fatal(1,"capacity/replace ready incorrect (student TODO)");
                if(ov && odata!==expected[head]) $fatal(1,"oldest result incorrect before edge");
                if(ov&&ready_i) begin head=head+1;consumed=consumed+1;end
                if(valid_i&&ir) begin
                    expected[tail]=3*data_i+7;tail=tail+1;
                    produced=produced+1;accepted_this=1;
                end
            end
            @(posedge clk);#1;
            if(reset_i) begin
                if(ov!==0||odata!==0) $fatal(1,"reset did not clear occupied slot/data");
            end else begin
                if(tail-head>1) $fatal(1,"more than one item accepted into one slot");
                if(ov!==(tail!=head)) $fatal(1,"lost/duplicated item after clock edge");
                if(ov && odata!==expected[head]) $fatal(1,"transformed value or ordering incorrect");
                if(old_valid&&!ready_i && (ov!==1||odata!==old_data))
                    $fatal(1,"output changed during backpressure");
            end
        end
    endtask
    task arithmetic_cycle;
        input v;input [7:0] a0,b0,c0,d0;
        begin
            @(negedge clk);av=v;aa=a0;ab=b0;ac=c0;ad=d0;iv=0;orr=1;
            @(posedge clk);#1;
            if(cv!==qv1 || pvout!==qv2) $fatal(1,"arithmetic valid latency mismatch");
            if(cv && csum!==qs1) $fatal(1,"chain arithmetic mismatch");
            if(pvout && psum!==qs2) $fatal(1,"pipeline arithmetic mismatch");
            qv2=qv1;qs2=qs1;qv1=v;now_sum=a0+b0+c0+d0;qs1=now_sum;
        end
    endtask
    initial begin
        cycle(1,255,1,1);cycle(0,0,0,0);
        cycle(1,0,0,0); // Accept even when downstream is stalled, because slot is empty.
        repeat(9) cycle(1,255,0,0); // Legal stable producer offer; must not overwrite.
        cycle(1,255,1,0); // Consume 7 and simultaneously replace by 772.
        cycle(0,0,0,0);cycle(0,0,1,0);cycle(0,0,1,0);
        for(i=0;i<256;i=i+1) cycle(1,i,1,0);
        cycle(0,0,1,0);
        if(tail!=head) $fatal(1,"continuous stream did not drain");
        for(i=0;i<500;i=i+1) begin
            lfsr={lfsr[14:0],lfsr[15]^lfsr[13]^lfsr[12]^lfsr[10]};
            if(!pv) begin pv=lfsr[2];pd=lfsr[15:8];end
            cycle(pv,pd,lfsr[0],0);
            if(accepted_this) pv=0;
        end
        if(pv) cycle(1,pd,1,0);
        cycle(0,0,1,0);cycle(0,0,1,0);
        if(tail!=head || produced!=consumed) $fatal(1,"stream lost, duplicated, or stranded results");
        cycle(1,73,0,0);cycle(1,9,0,0);cycle(1,9,1,1); // Reset cancels held data and request.
        cycle(0,0,1,0);cycle(0,0,1,0);
        if(ov!==0) $fatal(1,"stale output after reset");
        cycle(1,128,1,0);cycle(0,0,1,0);
        // Variants both implement sum(a,b,c,d); oracle uses integer math, not the adder tree.
        arithmetic_cycle(1,255,255,255,255);
        arithmetic_cycle(1,0,0,0,0);arithmetic_cycle(0,23,1,2,3);
        for(i=0;i<100;i=i+1) begin
            lfsr={lfsr[14:0],lfsr[15]^lfsr[13]^lfsr[12]^lfsr[10]};
            arithmetic_cycle(lfsr[0],lfsr[7:0],lfsr[15:8],i,255-i);
        end
        arithmetic_cycle(0,0,0,0,0);arithmetic_cycle(0,0,0,0,0);arithmetic_cycle(0,0,0,0,0);
        arithmetic_cycle(1,10,20,30,40);
        @(negedge clk);rst=1;av=1;
        @(posedge clk);#1;
        if(cv!==0 || pvout!==0 || csum!==0 || psum!==0)
            $fatal(1,"arithmetic reset did not cancel in-flight data");
        @(negedge clk);rst=0;av=0;qv1=0;qv2=0;qs1=0;qs2=0;
        arithmetic_cycle(0,0,0,0,0);arithmetic_cycle(0,0,0,0,0);arithmetic_cycle(0,0,0,0,0);
        // STUDENT TEST ADDITION: alternate a long output stall with one-cycle
        // openings, preserving producer data until accepted; predict the ordered values.
        $display("PASS lab11");$finish;
    end
    initial begin #100000; $fatal(1,"lab11 watchdog expired");end
endmodule
