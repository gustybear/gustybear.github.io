`timescale 1ns/1ps
module tb_lab08;
    reg clk=0; always #5 clk=~clk;
    reg rst=1,tick=0,start=0,key0=0,key1=0;
    wire show_on,show_bit,accepting,won,lost,active;
    wire [1:0] index; wire [2:0] state_code;
    lab08_core dut(.clk(clk),.rst(rst),.show_tick(tick),.start_level(start),
        .zero_level(key0),.one_level(key1),.show_on(show_on),.show_bit(show_bit),
        .accepting(accepting),.won(won),.lost(lost),.active(active),
        .step_index(index),.state_code(state_code));
    task cycle;
        input t,s,z,o;
        begin
            @(negedge clk); tick=t;start=s;key0=z;key1=o;
            @(posedge clk); #1;
        end
    endtask
    task reset_game;
        begin
            @(negedge clk);rst=1;tick=0;start=0;key0=0;key1=0;
            @(posedge clk);#1;
            if(state_code!==0 || active!==0 || won!==0 || lost!==0 || show_on!==0)
                $fatal(1,"reset did not restore idle outputs");
            @(negedge clk);rst=0;
        end
    endtask
    task start_game;
        begin
            cycle(0,1,0,0);
            if(show_on!==1 || show_bit!==1 || index!==0 || active!==1)
                $fatal(1,"start must show first symbol 1 (student FSM TODO)");
            cycle(0,0,0,0);
        end
    endtask
    task finish_display;
        input hold_one;
        integer i; reg [3:0] visible;
        begin
            visible=4'b0000;
            for(i=0;i<4;i=i+1) begin
                if(show_on!==1 || index!==i) $fatal(1,"visible symbol/index mismatch");
                visible={visible[2:0],show_bit};
                cycle(1,0,0,hold_one);
                if(show_on!==0 || accepting!==0) $fatal(1,"symbol must be followed by a blank gap");
                cycle(0,0,0,hold_one);
                if(show_on!==0) $fatal(1,"gap ended without a tick");
                cycle(1,0,0,hold_one);
            end
            if(visible!==4'b1011) $fatal(1,"display must emit 1,0,1,1 in that order");
            if(accepting!==1 || index!==0 || show_on!==0) $fatal(1,"entry phase not initialized");
        end
    endtask
    task respond;
        input value;
        begin cycle(0,0,0,0);cycle(0,0,!value,value);cycle(0,0,0,0);end
    endtask
    initial begin
        reset_game;start_game;finish_display(0);
        respond(1);if(index!==1 || !accepting) $fatal(1,"first correct response rejected");
        respond(0);respond(1);respond(1);
        if(won!==1 || lost!==0 || accepting!==0) $fatal(1,"correct four-bit sequence must win");
        repeat(3) cycle(1,0,1,1);
        if(!won) $fatal(1,"terminal state changed without restart/reset");
        start_game;finish_display(0);respond(0);
        if(lost!==1 || won!==0) $fatal(1,"wrong first bit must lose");
        reset_game;start_game;finish_display(0);
        cycle(0,0,1,1);
        if(!lost) $fatal(1,"simultaneous keys must lose, not select a priority");
        reset_game;start_game;finish_display(0);
        cycle(0,0,0,1);
        repeat(7) cycle(0,0,0,1);
        if(index!==1 || !accepting) $fatal(1,"held button was counted more than once");
        cycle(0,0,1,1);
        if(!lost) $fatal(1,"a new press while the opposite key is held must lose");
        reset_game;start_game;finish_display(1);
        repeat(3) cycle(0,0,0,1);
        if(index!==0 || !accepting) $fatal(1,"button held across display/input boundary counted");
        cycle(0,1,0,1);
        if(index!==0 || !accepting) $fatal(1,"start during input must be ignored");
        cycle(0,0,0,0);respond(1);respond(0);respond(1);respond(1);
        if(!won) $fatal(1,"release/repress after display must work");
        reset_game;start_game;cycle(1,0,0,0);reset_game;
        repeat(4) cycle(1,0,0,0);
        if(state_code!==0) $fatal(1,"reset during display left a pending game");
        start_game;finish_display(0);respond(1);reset_game;
        if(index!==0 || accepting!==0) $fatal(1,"reset during entry failed");
        // STUDENT TEST ADDITION: reset while both response keys are held,
        // release them, and complete a new game; explain the expected events.
        $display("PASS lab08");$finish;
    end
    initial begin #100000; $fatal(1,"lab08 watchdog expired");end
endmodule
