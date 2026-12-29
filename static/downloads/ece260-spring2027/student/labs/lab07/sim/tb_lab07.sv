`timescale 1ns/1ps
module tb_lab07;
    reg clk=0;always #5 clk=~clk;
    reg rst=1,enable=0,capture_level=0;
    reg [7:0] data=0;
    wire [7:0] captured;
    wire [3:0] event_count;
    wire event_pulse;
    reg gate=1,d=0;
    wire q_latch,q_ff;
    integer expected_data=0,expected_count=0,checks=0,i;
    reg previous=0,expected_pulse=0;
    reg [7:0] before_data;
    reg [3:0] before_count;
    reg before_pulse;
    lab07_core dut(clk,rst,enable,capture_level,data,captured,event_count,event_pulse);
    lab07_storage_demo storage(clk,gate,d,q_latch,q_ff);
    task step;
        input reset_value,enabled,level_value;
        input [7:0] data_value;
        begin
            @(negedge clk);
            before_data=captured;before_count=event_count;before_pulse=event_pulse;
            rst=reset_value;enable=enabled;capture_level=level_value;data=data_value;
            // An input change, including synchronous reset, cannot update state early.
            #1;
            if(captured !== before_data || event_count !== before_count || event_pulse !== before_pulse)
                $fatal(1,"lab07 state changed away from the rising clock edge");
            if(reset_value) begin expected_data=0;expected_count=0;expected_pulse=0;previous=0;end
            else begin
                expected_pulse=level_value && !previous;
                if(enabled && expected_pulse) begin
                    expected_data=data_value;expected_count=(expected_count+1)%16;
                end
                previous=level_value;
            end
            @(posedge clk);#1;
            if(captured !== expected_data[7:0] || event_count !== expected_count[3:0] || event_pulse !== expected_pulse)
                $fatal(1,"lab07 reset=%b enable=%b level=%b data=%h expected data/count/pulse=%h/%0d/%b got=%h/%0d/%b",rst,enable,capture_level,data,expected_data[7:0],expected_count,expected_pulse,captured,event_count,event_pulse);
            checks=checks+1;
        end
    endtask
    initial begin
        // Demonstrate transparency between clock edges without racing a clock.
        @(posedge clk);#1;
        @(negedge clk);d=1;#1;
        if(q_latch !== 1 || q_ff !== 0) $fatal(1,"lab07 latch/FF transparency demonstration failed");
        @(posedge clk);#1;
        if(q_ff !== 1) $fatal(1,"lab07 FF did not capture at edge");
        @(negedge clk);gate=0;d=0;#1;
        if(q_latch !== 1 || q_ff !== 1) $fatal(1,"lab07 storage hold demonstration failed");
        @(posedge clk);#1;
        if(q_latch !== 1 || q_ff !== 0) $fatal(1,"lab07 closed latch/FF difference failed");
        step(1,1,1,8'hff);step(0,1,0,0);
        step(0,1,1,8'ha5);
        repeat(4) step(0,1,1,8'h3c); // held button cannot recapture changed data
        step(0,1,0,0);step(0,1,1,8'h5a);
        step(0,0,0,0);step(0,0,1,8'hee); // pulse detected but not accepted
        step(0,1,1,8'hdd);step(0,1,1,8'hcc); // re-enable while held is not a new event
        step(0,1,0,0);step(0,1,1,8'h11);
        step(1,1,1,8'hff); // reset wins over an event and clears history
        step(0,1,1,8'h22); // high after reset is a fresh event by contract
        step(0,1,1,8'h33);
        for(i=0;i<256;i=i+1) begin step(0,1,0,~i);step(0,1,1,i);end
        step(1,0,0,0);step(0,0,0,8'hff);
        $display("lab07: %0d edge checks plus storage demo",checks);$display("PASS lab07");$finish;
    end
    initial begin #100000;$fatal(1,"lab07 watchdog expired");end
endmodule
