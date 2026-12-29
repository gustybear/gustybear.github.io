`timescale 1ns/1ps
module tb_lab09;
    reg clk=0;always #5 clk=~clk;
    reg rst=1,ce=0;reg [7:0] brightness=0;
    wire pwm;wire [7:0] phase;wire [8:0] duty;
    lab09_core dut(.clk(clk),.rst(rst),.ce(ce),.brightness(brightness),
        .pwm(pwm),.phase(phase),.active_duty(duty));
    integer j,count;
    reg [7:0] held_phase;reg [8:0] held_duty;reg held_pwm;
    task cycle;
        input enable;input [7:0] sample;
        begin @(negedge clk);ce=enable;brightness=sample;@(posedge clk);#1;end
    endtask
    task reset_pwm;
        begin
            @(negedge clk);rst=1;ce=1;brightness=0;
            @(posedge clk);#1;
            if(phase!==255 || duty!==0 || pwm!==0) $fatal(1,"reset must override CE and force off");
            @(negedge clk);rst=0;ce=0;
        end
    endtask
    task check_period;
        input [7:0] sample;input integer expected_high;
        integer k,high_count;
        begin
            if(phase!==255) $fatal(1,"test must start immediately before a period boundary");
            high_count=0;
            for(k=0;k<256;k=k+1) begin
                cycle(1,sample);
                if(phase!==k) $fatal(1,"PWM phase sequence incorrect (student TODO)");
                if(duty!==expected_high) $fatal(1,"latched duty count incorrect");
                if(pwm!==0 && pwm!==1) $fatal(1,"unknown PWM output");
                if(expected_high>0 && (k==0 || k==expected_high-1) && pwm!==1)
                    $fatal(1,"pulse must begin at slot zero and include its last high slot");
                if(expected_high<256 && k==expected_high && pwm!==0)
                    $fatal(1,"pulse must fall at the specified duty boundary");
                if(pwm) high_count=high_count+1;
            end
            if(high_count!=expected_high)
                $fatal(1,"period high-slot count: expected %0d got %0d",expected_high,high_count);
        end
    endtask
    initial begin
        reset_pwm;
        // Explicit specification examples, not a duplicate of the DUT mapping expression.
        check_period(255,0);check_period(0,256);check_period(127,128);
        check_period(128,127);check_period(254,1);check_period(1,254);
        count=0;
        for(j=0;j<256;j=j+1) begin
            cycle(1,(j<50)?8'd127:8'd0);
            if(duty!==128) $fatal(1,"mid-period brightness change altered active duty");
            if(phase!==j) $fatal(1,"phase was reset by sample change");
            if(pwm) count=count+1;
        end
        if(count!=128) $fatal(1,"mid-period update corrupted pulse length");
        check_period(0,256); // The new sample is taken at the next wrap.
        for(j=0;j<17;j=j+1) cycle(1,127);
        held_phase=phase;held_duty=duty;held_pwm=pwm;
        repeat(9) begin
            cycle(0,0);
            if(phase!==held_phase || duty!==held_duty || pwm!==held_pwm)
                $fatal(1,"CE=0 must freeze slot and duty, despite a changing sample");
        end
        for(j=17;j<256;j=j+1) begin
            cycle(1,0);
            if(phase!==j || duty!==128) $fatal(1,"resume skipped slots or updated duty early");
        end
        check_period(0,256);
        cycle(1,0);repeat(11) cycle(1,0);reset_pwm;
        repeat(5) begin cycle(0,0);if(pwm!==0 || phase!==255) $fatal(1,"reset/off wait failed");end
        check_period(255,0);
        // STUDENT TEST ADDITION: brightness=64 must yield exactly 191 high slots.
        // Also choose whether a change just BEFORE or just AFTER wrap affects this period.
        $display("PASS lab09");$finish;
    end
    initial begin #100000; $fatal(1,"lab09 watchdog expired");end
endmodule
