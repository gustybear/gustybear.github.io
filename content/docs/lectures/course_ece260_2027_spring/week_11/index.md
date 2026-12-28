---
draft: false
title: 'Week 11: RTL datapaths, streaming memory and Midterm II review'
date: 2026-12-27
type: book
commentable: false
summary: ECE260 Spring 2027, Week 11 — RTL datapaths, streaming memory and Midterm II review.
tags:
- teaching
- ece260
- lecture notes
weight: 11
---

**ECE260: Introduction to Digital Design · Spring 2027**  
These lecture notes are the primary handout. Worked examples and optional practice supplement the official zyBooks readings and lab assignments; follow the course page for graded work, deadlines, and exam instructions. This expanded reader incorporates material developed for the 2026 offerings. Figures are original teaching schematics and timing diagrams; HDL examples are instructional and timing estimates are illustrative unless stated otherwise.

**Mar 22, 24 (Mar 26 holiday) | Theme:** A system is a controller plus datapath and explicit interfaces.

**Outcomes:** Partition controller/datapath; schedule register transfers; reason about resource sharing and initiation interval; design synchronous FIFO occupancy; understand ready/valid and verification properties.

## Monday Mar 22 — RTL design and algorithmic state machines


Register transfers describe state updates at clock edges (R←f(inputs,old registers)). Draw a datapath for y=(a+b)+(c+d) with four unsigned 12-bit samples. Parallel implementation: two 13-bit partial adders, one 14-bit final adder; option to pipeline between. Shared implementation: capture operands at E0; one 14-bit adder with muxed inputs, partial0 E1, partial1 E2, final result E3. State table:
| State | mux select | register enable | next |
|---|---|---|---|
| IDLE | — | operand regs if request accepted | ADD_AB if accept |
| ADD_AB | a,b | partial0 | ADD_CD |
| ADD_CD | c,d | partial1 | ADD_Y |
| ADD_Y | p0,p1 | result | IDLE |
Accept next E4 if no output stalls, II=4 cycles, latency from E0 to E3=3 periods. If input every 2 cycles, backlog grows even with FIFO. A finite buffer absorbs bursts, not a sustained service deficit. Make students explicitly label acceptance and result availability edges. 
Digital design ASM chart: state box (unconditional actions), decision box (condition), conditional outputs; state transitions occur each clock. Controller generates mux selects, enables, op and handshake. Datapath returns comparison/status flags.
```systemverilog
// Datapath fragment. Each operand is widened before arithmetic.
always_comb begin
  lhs = '0; rhs = '0; // 14-bit
  case (state)
    ADD_AB: begin lhs={2'b0,a_q}; rhs={2'b0,b_q}; end
    ADD_CD: begin lhs={2'b0,c_q}; rhs={2'b0,d_q}; end
    ADD_Y:  begin lhs={1'b0,p0}; rhs={1'b0,p1}; end
    default: begin end
  endcase
end
assign sum = lhs + rhs;
```
Ready/valid transfers exactly when both high at rising edge. Producer asserting valid must keep data stable until accepted. Consumer may deassert ready. Distinguish a transient done pulse (consumer always accepts) from a valid-held response. A register slice can break long combinational backpressure paths; don't create combinational loops.

### RTL scheduling: the controller and the hardware it controls

The 2026 course emphasized how a C-like algorithm translates to registers, muxes, arithmetic units and a control FSM, not only to a behavioral statement. A register transfer "P←A+B" means hardware continuously calculates A+B and an enable captures it at an edge. To use one arithmetic unit multiple times, schedule its operands and destinations.

![Shared adder with operand selection and feedback registers](fig_shared.svg)

*Figure 1. State selects two inputs to one 14-bit adder and the destination register. The controller accepts request operands in IDLE, then sequences partial0, partial1 and final result.*

For 12-bit unsigned inputs, pair sums need 13 bits and the four-term result 14 bits. If a request arrives every 20 cycles and is due within 8, resource sharing is feasible. At a 100 MHz clock the E0-to-E3 computation latency is 30 ns (excluding external transfer overhead). A parallel tree has greater potential throughput but uses three additions; extra muxes/registers in shared architecture may offset savings.

```systemverilog
module shared_sum4(input logic clk,rst,req_valid,
    input logic [11:0] a,b,c,d,
    output logic req_ready,done,output logic [13:0] y);
    typedef enum logic [1:0] {IDLE,AB,CD,FIN} state_t;
    state_t state;
    logic [11:0] aq,bq,cq,dq;
    logic [12:0] p0,p1;
    logic [13:0] lhs,rhs,add_result;
    assign req_ready=(state==IDLE);
    assign add_result=lhs+rhs;
    always_comb begin
        lhs='0; rhs='0;
        case(state)
          AB: begin lhs={2'b0,aq}; rhs={2'b0,bq}; end
          CD: begin lhs={2'b0,cq}; rhs={2'b0,dq}; end
          FIN: begin lhs={1'b0,p0}; rhs={1'b0,p1}; end
          default: begin end
        endcase
    end
    always_ff @(posedge clk) begin
        if(rst) begin state<=IDLE; done<=0; y<=0; end
        else begin
            done<=0;
            case(state)
              IDLE: if(req_valid) begin
                  aq<=a; bq<=b; cq<=c; dq<=d; state<=AB;
              end
              AB: begin p0<=add_result[12:0]; state<=CD; end
              CD: begin p1<=add_result[12:0]; state<=FIN; end
              FIN: begin y<=add_result; done<=1; state<=IDLE; end
              default: state<=IDLE;
            endcase
        end
    end
endmodule
```

This pulse-done interface assumes every completion is consumed. For backpressure, add a HOLD state with out_valid and remain there until out_ready. Do not allow a new transaction to overwrite the result before acceptance. For A=B=C=D=4095, expected y=16380. For A=10,B=20,C=30,D=40, p0=30,p1=70,y=100. Demonstrate that the captured operands, not subsequently changing request inputs, are used.

### Algorithmic controller: fixed-length sample average

A sensor sends a frame of eight unsigned 10-bit samples with arbitrary gaps. On start, clear sum and count; accept only sample_valid during RUN; update sum and count only on accepted sample; after eighth sample, present average and hold until taken. Max sum 8184 (13 bits). A common nonblocking mistake: on the final edge, y<=sum>>3 uses the old sum and omits the last sample. Calculate total_next before the edge, then use it to update both.

![ASM chart for sample average](fig_asm.svg)

*Figure 2. State box actions are unconditional while the state is active; decision diamonds use status at the same edge. Final sample both updates sum and captures its derived average.*

```systemverilog
module avg8(input logic clk,rst,start,sample_valid,out_ready,
    input logic [9:0] sample,
    output logic ready,sample_ready,out_valid,
    output logic [9:0] mean);
    typedef enum logic [1:0] {IDLE,RUN,HOLD} state_t;
    state_t state;
    logic [12:0] sum,total_next;
    logic [2:0] count;
    assign ready=(state==IDLE);
    assign sample_ready=(state==RUN);
    assign out_valid=(state==HOLD);
    assign total_next=sum+{3'b0,sample};
    always_ff @(posedge clk) begin
        if(rst) begin state<=IDLE; sum<=0; count<=0; mean<=0; end
        else case(state)
            IDLE: if(start) begin sum<=0; count<=0; state<=RUN; end
            RUN: if(sample_valid) begin
                sum<=total_next;
                if(count==7) begin mean<=total_next[12:3]; state<=HOLD; end
                else count<=count+1'b1;
            end
            HOLD: if(out_ready) state<=IDLE;
            default: state<=IDLE;
        endcase
    end
endmodule
```

Input sample accepted when sample_ready and sample_valid; start accepted only in IDLE, no sample accepted on start edge. Test all zero, eight 1023s, last sample=800 others zero (mean 100), pauses between samples, reset mid-frame, and hold output under stall. The testbench must count accepted transactions, not clock cycles.

## Wednesday Mar 24 — FIFO, memory and sequential review


Design 4-entry synchronous FIFO. Array stores words, write/read pointers modulo4, count 0…4 (3 bits). Define conservative protocol: in_ready=(count<4), out_valid=(count>0), push=in_ready AND in_valid, pop=out_valid AND out_ready. No bypass on empty, no acceptance of push while full even if pop (conservative; faster designs permit simultaneous exchange). count_next=count+push−pop; pointers advance only on accepted operation. FIFO head must hold under downstream stall; RAM with synchronous read needs output staging, so explain show-ahead data validity contract and inference differences. Do not clear every data word on reset unless required; empty flag makes stale words inaccessible.

| Before edge | input / ready consumer | accepted | After queue |
|---|---|---|---|
| [] | A / 0 | push A | [A] |
| [A] | B / 1 | push B, pop A | [B] |
| [B] | C / 0 | push C | [B,C] |
| [B,C] | D / 0 | push D | [B,C,D] |
| [B,C,D] | E / 0 | push E | [B,C,D,E] |
| [B,C,D,E] | F / 1 | pop B only | [C,D,E] |
| [C,D,E] | F / 1 | push F, pop C | [D,E,F] |

**Verification:** independent queue in testbench; push on accepted input, compare popped head only on accepted output. Directed tests reset, full, empty, same-cycle push/pop, long backpressure, wraparound, varying values. Count never outside [0,4]; no pop empty; ordering and no drop/duplicate. Property example (for standard sampled SVA with reset):
```systemverilog
assert property (@(posedge clk) disable iff (rst)
   out_valid && !out_ready |=> out_valid && $stable(out_data));
```
Bounded formal can find short counterexample; unbounded proof with correct model and assumptions is stronger, but does not cover analog timing or unstated behavior [4]. Use cover to show full/wrap/pop cases reached; assumptions must not prohibit traffic. AI's testbench can accidentally exclude the case that reveals corruption.

**Review questions:** Why nonblocking? simultaneous old-state sampling; 4ns path+.5ns C-Q+.5ns setup → T≥5ns; 4-state binary FSM needs 2 FF or one-hot 4; synchronizer cannot ensure bus coherence; full-to-pop FIFO above stalls input. ASM: identify muxes and enables for resource sharing.

**Suggested practice:** synchronous FIFO plus testbench queue; compare intended memory inference and latency. Package design log including reset, widths, acceptance and property assumptions. Review supports Midterm II; format and date independent.

### FIFO and memory primitives

![Synchronous circular FIFO with pointers and count](fig_fifo.svg)

*Figure 3. Four storage entries, independent write and read pointers, and an occupancy counter. Full and empty both can have matching pointer indices, so count or extra wrap information disambiguates them.*

The read and write pointers wrap modulo depth. Counter grows for push only, shrinks for pop only, unchanged when both accepted. A show-ahead FIFO presents oldest data whenever out_valid; this implementation is conservative (when full, no push even if pop; when empty, no bypass). Memory reads are asynchronous for a tiny array, which may map to distributed rather than block RAM.

```systemverilog
module fifo4 #(parameter int W=8)(
    input logic clk,rst,in_valid,out_ready,
    input logic [W-1:0] in_data,
    output logic in_ready,out_valid,
    output logic [W-1:0] out_data);
    logic [W-1:0] mem[0:3];
    logic [1:0] rd,wr;
    logic [2:0] count;
    logic push,pop;
    assign in_ready=(count!=4);
    assign out_valid=(count!=0);
    assign out_data=mem[rd];  // ignored when !out_valid
    assign push=in_ready&&in_valid;
    assign pop=out_ready&&out_valid;
    always_ff @(posedge clk) begin
        if(rst) begin rd<=0; wr<=0; count<=0; end
        else begin
            if(push) begin mem[wr]<=in_data; wr<=wr+1'b1; end
            if(pop) rd<=rd+1'b1;
            case({push,pop})
              2'b10: count<=count+1'b1;
              2'b01: count<=count-1'b1;
              default: count<=count;
            endcase
        end
    end
endmodule
```

Example: start empty; push A/B/C/D on four edges → count=4, rd=wr=0. Attempt E at full with no pop → rejected. When out_ready goes high with E still valid, pop A (no push), count=3; next edge pop B and push E at index0, count=3; queue now C,D,E. While output stalled the read pointer does not advance, and a legal push cannot replace the head.

### Independent FIFO verification

```systemverilog
// Testbench monitor; reset/drive signals elsewhere, before sampling edges.
logic [7:0] expected_q[$];
logic [7:0] exp;
always @(posedge clk) begin
    if(rst) expected_q.delete();
    else begin
        if(out_valid && out_ready) begin
            if(expected_q.size()==0) $fatal(1,"unexpected pop");
            exp=expected_q.pop_front();
            if(out_data!==exp) $fatal(1,"wrong FIFO data");
        end
        if(in_valid && in_ready) expected_q.push_back(in_data);
        if(expected_q.size()>4) $fatal(1,"overflow");
    end
end
```

The monitor samples pre-edge transfer data and enqueues after checking the pre-existing head; the conservative no-bypass contract permits this. Directed tests must cover reset when full, pointer wrap, arbitrary producer/consumer stalls and simultaneous push+pop. Ensure stimulus obeys input data stability under backpressure. An async FIFO is a different design with clock-specific status and pointer CDC.

**Review:** Identify datapath vs controller; derive an ASM chart; estimate storage; trace accepted operations; distinguish reset, operation latency, initiation interval and output stability. This is central to the latter-semester RTL assessment emphasis in 2026.

## References and further reading

- [4] YosysHQ, [SymbiYosys](https://yosyshq.readthedocs.io/projects/sby/en/latest/).


*2026 teaching emphasis: ASM/datapath design, shared arithmetic, sample averaging, memory and FIFO.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)

