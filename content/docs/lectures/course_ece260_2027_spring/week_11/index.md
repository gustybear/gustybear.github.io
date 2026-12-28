---
draft: false
title: 'Week 11: RTL datapaths, streaming memory and Midterm II review'
subtitle: 'ECE 260: Introduction to Digital Design · Spring 2027'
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

Follow the dated sections during lecture; use the complete RTL and verification examples for demonstrations and study. See the [course-wide guide](../#how-to-use-the-notes) for conventions and the course page for graded work, deadlines and exam scope.

**Mar 22, 24 (Mar 26 holiday) | Theme:** A system is a controller plus datapath and explicit interfaces.

## Connection to the course

**Builds on:** Weeks 7–9 established state, FSMs, counters, serial transfers and interface timing. This week resumes after spring recess and uses those pieces as building blocks.

**This week:** Move from individual components to a complete algorithm with explicit acceptance, computation and result-transfer events.

**Next connection:** [Week 12](../week_12/) compares implementations of the same contract for timing, throughput, area and power before explaining physical implementation.

### Learning goals

- Partition an algorithm into a controller and datapath, then schedule its register transfers.
- Explain resource sharing, operation latency and initiation interval using acceptance edges.
- Design a synchronous FIFO and verify occupancy, ordering and output stability.
- Connect HLSM/ASM descriptions to synthesizable RTL and Midterm II review.

## Monday Mar 22 — RTL design and algorithmic state machines

### From an algorithm to a controller and datapath

A register transfer R←f(inputs,old registers) specifies the value captured at an active edge. Hardware evaluates the function; register enables select when to capture it. The controller generates mux selects, enables, arithmetic operations and handshake signals. The datapath returns comparison and status flags.

A **high-level state machine (HLSM)** describes algorithm steps with variables, arithmetic and conditions. An **algorithmic state machine (ASM) chart** expresses the same clocked control idea with state boxes, decision boxes and conditional actions. These are complementary descriptions of controller/datapath behavior, not extra hardware components.

Within an ASM block, decisions are combinational and select the actions/next state for one clock interval; each decision box does not consume an extra cycle. A state box lists unconditional actions, while a decision can select conditional actions. Translate the HLSM/ASM into actual registers, operators, muxes and an FSM, then check edge-by-edge behavior.

### Schedule four additions on shared hardware

Compute y=(a+b)+(c+d) for four unsigned 12-bit samples. Each pair sum needs 13 bits and the total needs 14. A parallel tree uses two partial adders and one final adder, with an optional register boundary. A shared implementation captures inputs at E0 and uses one 14-bit adder for partial0 at E1, partial1 at E2 and the final result at E3.

| State | mux select | register enable | next |
|---|---|---|---|
| IDLE | — | operand regs if request accepted | ADD_AB if accept |
| ADD_AB | a,b | partial0 | ADD_CD |
| ADD_CD | c,d | partial1 | ADD_Y |
| ADD_Y | p0,p1 | result | IDLE |

With no output stalls, the next request is accepted at E4. Thus the initiation interval is four cycles and acceptance-to-result latency is E0→E3, three clock periods. At 100 MHz that latency is 30 ns, excluding external result-transfer overhead. Label both the acceptance edge and first valid result edge.

![Shared adder with operand selection and feedback registers](fig_shared.svg)

*Figure 1. State selects two inputs to one 14-bit adder and the destination register. The controller accepts request operands in IDLE, then sequences partial0, partial1 and final result.*

If a request arrives every 20 cycles and is due within eight, sharing is feasible. If requests arrive every two cycles, backlog grows even with a FIFO. A finite buffer absorbs bursts; it cannot repair a sustained service-rate deficit. Parallel hardware has greater potential throughput, but extra muxes/registers can offset the area savings of sharing.

### Implement the shared datapath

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

### Define result transfer separately from computation

A ready/valid transfer occurs at a rising edge when both signals are high. Once asserted, valid and its data must remain stable until accepted. A producer with data available must not wait for ready before asserting valid; otherwise a consumer that waits for valid can deadlock with it. A consumer may deassert ready. A one-cycle done pulse is sufficient only under a contract that every completion is consumed.

A register slice can break a long combinational backpressure path. Do not create combinational loops between ready and valid logic. Acceptance-to-result latency describes when computation finishes; a stalled consumer can delay the later result-transfer edge.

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

### Define a conservative synchronous FIFO contract

Use four storage entries, modulo-four read/write pointers and a three-bit occupancy count from 0 to 4. Both full and empty can have equal pointer indices, so occupancy or additional wrap information distinguishes them.

![Synchronous circular FIFO with pointers and count](fig_fifo.svg)

*Figure 3. Four storage entries, independent write and read pointers, and an occupancy counter. Full and empty both can have matching pointer indices, so count or extra wrap information disambiguates them.*

| Signal/event | Definition |
|---|---|
| in_ready | count < 4 |
| out_valid | count > 0 |
| push | in_ready AND in_valid |
| pop | out_valid AND out_ready |
| count_next | count + push − pop |

Pointers advance only on accepted operations. This conservative FIFO has no empty bypass and rejects a push while full even if a pop occurs on that edge. Faster designs can permit that full-queue exchange, but their contract differs. Output data must remain stable while valid is high and the consumer stalls.

### Implement storage, pointers and occupancy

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

This tiny show-ahead implementation uses asynchronous array reads: the oldest data is visible whenever out_valid is high. It may map to distributed RAM rather than block RAM. A synchronous-read RAM needs output staging and a corresponding validity/latency contract. Do not reset every data word unless required; reset metadata makes stale entries inaccessible.

### Trace full, empty and simultaneous transfers

| Before edge | input / ready consumer | accepted | After queue |
|---|---|---|---|
| [] | A / 0 | push A | [A] |
| [A] | B / 1 | push B, pop A | [B] |
| [B] | C / 0 | push C | [B,C] |
| [B,C] | D / 0 | push D | [B,C,D] |
| [B,C,D] | E / 0 | push E | [B,C,D,E] |
| [B,C,D,E] | F / 1 | pop B only | [C,D,E] |
| [C,D,E] | F / 1 | push F, pop C | [D,E,F] |

For a wraparound check, start empty and push A/B/C/D. Count becomes 4 and rd=wr=0. Reject E while full with no pop. With E held valid and the consumer ready, the next edge pops A only; the following edge pops B and pushes E at index 0. The queue is now C,D,E. While stalled, a legal push cannot replace the head.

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

### State verification properties

Check that occupancy stays within [0,4], no empty pop is accepted, and output order has no dropped or duplicated entries. Directed tests should include reset, full/empty transitions, pointer wrap, simultaneous push/pop, varying data and long backpressure. The producer must obey input stability while stalled.

```systemverilog
assert property (@(posedge clk) disable iff (rst)
   out_valid && !out_ready |=> out_valid && $stable(out_data));
```
Bounded formal can find short counterexample; unbounded proof with correct model and assumptions is stronger, but does not cover analog timing or unstated behavior [4]. Use cover to show full/wrap/pop cases reached; assumptions must not prohibit traffic. AI's testbench can accidentally exclude the case that reveals corruption.

### Midterm II review and practice

- Explain why nonblocking assignments make registers sample the old state together.
- For a 4 ns path, 0.5 ns clock-to-Q and 0.5 ns setup, calculate T≥5 ns under the ideal clock assumptions.
- Compare a four-state binary encoding (two flip-flops) with one-hot (four).
- Explain why separate synchronizers do not guarantee bus coherence.
- Trace why the conservative full-to-pop FIFO stalls its input.
- Derive the mux selects, enables and status tests for an HLSM/ASM datapath.
- Distinguish reset, acceptance-to-result latency, initiation interval and output stability.

Practice with the FIFO and its independent reference queue. Compare intended memory inference and read latency. Record reset, widths, acceptance rules and property assumptions in the design log. This material supports Midterm II; follow the course page for its date and format.

## References and further reading

- [4] YosysHQ, [SymbiYosys](https://yosyshq.readthedocs.io/projects/sby/en/latest/).


*2026 teaching emphasis: ASM/datapath design, shared arithmetic, sample averaging, memory and FIFO.*

---

[All lecture notes](../) · [Spring 2027 course page](../../../../teaching/course_ece260_2027_spring/)
