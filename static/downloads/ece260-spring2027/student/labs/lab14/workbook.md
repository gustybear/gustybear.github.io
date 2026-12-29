# Lab 14 — Cache lookup and locality

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab14-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab14/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab14/report-template.md)

**Editable RTL templates:** [`rtl/lab14_lookup.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab14/rtl/lab14_lookup.sv)  
**Testbench:** [`sim/tb_lab14.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab14/sim/tb_lab14.sv)

**Supplied board adapter:** [`rtl/lab14_top.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab14/rtl/lab14_top.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 15 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_15/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 6: Internet and Performance](https://gustybear.github.io/docs/labs/picow/lab_06/) · [Pico W Lab 7: Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/).

A program repeatedly accesses data; performance depends on where data resides and in which order it is requested. This cache model exposes locality, conflicts and waiting.

**Transfer checkpoint:** Predict which later access reuses a stored line and which access evicts it. Distinguish modeled memory service cost from network latency or physical FPGA timing.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

ECE 260, Spring 2027, Tuesday, April 20, 165 minutes, 10 points

## Purpose and connections

A fast arithmetic circuit is useful only when its data can arrive. Today you build the small combinational lookup inside a supplied read-only cache model and examine how address placement changes misses and service time. The experiment compares two caches with equal data capacity, so “more hits” cannot be explained simply by giving one design more storage.

By checkoff you should decompose a byte address into offset/index/tag, qualify a tag match with a valid bit, select the correct word and way, predict an exact access trace, and distinguish modeled memory timing from FPGA measurements. You do not implement replacement, refill, write-back or coherence today; those mechanisms are supplied or outside this read-only exercise.

In the proposed freshman course a software program repeatedly reads sensor values or arrays. Here you study where those values are stored and why access order matters. If you have not taken that lab, the trace table below supplies the entire workload. Review powers of two and Lab 5 multiplexers, Lab 7 valid state, and Lab 11 ready/valid handshakes. The required simulation needs no sensor, OLED, network or CPU compiler. The optional Basys 3 wrapper provides a physical demonstration of the cache model.

**Tuesday bridge.** Monday introduces memories and locality; cache mapping is taught Wednesday. Read the 15–20 minute mapping primer below before the meeting. The opening walkthrough derives one address. The required architecture comparison is simulation-centered; use the optional board demonstration to observe the same model after its lookup logic is complete.

## Files and execution

Run `python scripts/run_lab.py --lab 14` from the student package root. Follow the root README for the supported Windows/macOS environment and optional `--apio` tool prefix. The top is `tb_lab14`; the checker emits `PASS lab14` only after field, data, trace, timing and reset checks. Add `--waves` to write `build/lab14/student/wave.vcd`.

| File | Function | Student responsibility |
| --- | --- | --- |
| `rtl/lab14_lookup.sv` | Set/tag decomposition, hit/way selection and selected word | Complete the bounded TODO |
| `rtl/lab14_cache.sv` | Arrays, replacement, backing memory, refill and response state | Supplied; inspect |
| `sim/tb_lab14.sv` | Two organizations, known trace and self-checks | Retain checks; add one independent case |
| `traces.csv` | Addresses used by the required experiment | Reference and prediction worksheet |

The starter returns zero index/tag/data and never reports a hit. It should compile and fail the direct lookup check. Do not bypass the cache or alter its backing values to make a broken lookup appear correct. An output value can be correct on a miss because the supplied refill returns the word; correctness also requires the specified hit behavior and timing.

## Exact organization and address contract

Both caches contain 64 data bytes in four 16-byte lines. Addresses are 8-bit **byte** addresses. A request is an aligned 32-bit word load, so bits 1:0 must be zero. All addresses 0–255 are backed by the model. A 16-byte line contains four 32-bit words; offset-zero is packed into the low 32 bits of the line vector.

| Property | Direct mapped (`WAYS=1`) | Two way (`WAYS=2`) |
| --- | --- | --- |
| Total data capacity |64 bytes|64 bytes|
| Line size / total lines |16 bytes /4|16 bytes /4|
| Number of sets |4|2|
| Offset bits |4|4|
| Index bits |2|1|
| Tag bits |2|3|
| Ways examined per lookup |1|2|

Derive set count as capacity/(line size×ways), then split the address. The HDL index port is always two bits wide and the tag port four bits wide to simplify the common interface; zero-extend the meaningful fields. Do not confuse a port’s padded width with the number of address bits it represents.

The wrapper uses your set index to present that set’s lines and metadata. Your module compares the address tag against each presented tag, **and** checks the corresponding valid bit. In direct-mapped mode, the second presented way is ignored. In two-way mode, choose the matching way; the supplied model maintains at most one valid copy of a tag within a set. Select the 32-bit word using offset bits 3:2. On a miss, lookup `read_data` is zero; the later backing-memory response is produced by the supplied controller.

The initial state has every valid bit clear. Two-way replacement uses an invalid way first, preferring way 0 if both are invalid. Otherwise it replaces the least recently used way, with one replacement bit per set. Hits update that bit. All caches are read-only: there are no dirty bits or store-policy exercises.

Backing word number `w` contains the integer `3+17w`; for example byte addresses 0, 4, 16, 64, 128 contain 3, 20, 71, 275, 547. This deterministic content makes an incorrect word, set or refill visibly wrong. Byte address 4 means word 1, not word 4.

## Request, response and timing contract

A request is accepted at a rising edge with reset inactive and both `req_valid` and `req_ready` high. The model accepts one request at a time. It stores the address for a miss, so later input changes cannot redirect a pending refill. A response is transferred when reset is inactive and `rsp_valid && rsp_ready` is true at an edge. Valid and data remain stable while the consumer stalls.

Let E0 be the acceptance edge. A hit makes its response valid immediately after E0: acceptance-to-valid latency is 0 clock periods in this model, and the earliest transfer is E1. A miss uses `MISS_WAIT=3`: response validity appears after E3 and earliest transfer is E4. This convention counts the input lookup before the accepting edge; it is not a physical-FPGA zero-delay claim. The controller returns to IDLE after a response transfer, so this is not a fully pipelined cache.

Three counters have different meanings. `hits` and `misses` count accepted requests. `service_cycles` counts the acceptance cycle plus every MISS-state cycle, excluding idle gaps and response stalls: one service cycle per hit and four per miss. `elapsed_cycles` counts every reset-inactive edge, including harness delays and output holding. The testbench deliberately holds responses to check stability; elapsed time is therefore not a pure memory-latency measurement.

## Prelab prediction

Derive the fields for 0x00,0x04,0x40,0x50,0x80 and 0x94 in both organizations. Why do 0x00 and 0x40 compete in the direct-mapped cache? Why can both fit in one two-way set? Why does moving from 0x00 to 0x04 reuse a line while selecting another word?

Complete the hit/miss table in order from cold caches. Include replacement state after each two-way access. A cache must not report a hit merely because an invalid entry’s reset tag happens to match.

| Access | Byte address | Expected data | DM H/M | Two-way H/M | Replacement explanation |
| --- | --- | --- | --- | --- | --- |
|1|00|3| | | |
|2|04|20| | | |
|3|00|3| | | |
|4|40|275| | | |
|5|00|3| | | |
|6|40|275| | | |
|7|10|71| | | |
|8|14|88| | | |
|9|50|343| | | |
|10|10|71| | | |
|11|80|547| | | |
|12|40|275| | | |
|13|80|547| | | |
|14|00|3| | | |

## In-lab procedure

**1. Run the failing starter, 20 minutes.** Save the first failure. Inspect the direct lookup probe at address 0x94. The selected set is supplied independently, with one invalid matching tag and one valid matching tag. Explain why validity and word selection are tested before the full cache trace.

**2. Complete the lookup, 35 minutes.** Implement the set index and tag for each supported associativity. Compute hit0/hit1 from valid-and-tag comparison. Ignore way 1 in direct-mapped mode, select the matching way in two-way mode, and choose the correct 32-bit word. Use the current request address; do not add a clock or new state to this combinational module.

**3. Check data and placement, 30 minutes.** Run the trace and reconcile every hit/miss with your prelab table. For one conflict, draw the affected set before and after the access. Show why two caches can return identical correct data but have different service costs. Locate the third competing line at 0x80 and identify its eventual victim; two-way associativity is not unlimited capacity.

**4. Check interfaces and time, 30 minutes.** Inspect one hit and one miss at their acceptance edges. Measure cycles until response validity, then separately until transfer. Point to a held response when ready is low and show that data and validity remain stable. Explain why both models can have the same total elapsed harness time even though one has fewer service cycles.

**5. Add an independent case, 25 minutes.** Add a direct lookup case for another word offset, or another aligned trace with a manually predicted response. Retain the cold-cache reset check. A useful mutation temporarily removes a valid-bit qualifier; demonstrate the false hit that results, then restore the design. Do not use your own tag-splitting RTL as the sole oracle.

**6. Checkoff and recovery, 25 minutes.** Demonstrate a clean run and answer one individual mapping question. Leave optional line-size or write-policy work for after the required outcomes pass.

## Optional Basys 3 demonstration

The supplied `rtl/lab14_top.sv` includes `lab14_demo`, which runs the 14 requests from `traces.csv` through both cache organizations. Each organization runs independently and always accepts an available response. Complete the lookup TODO and pass the full testbench before exporting. The board harness does not reproduce the testbench's deliberately stalled responses, so do not compare their elapsed harness time as if it were the same experiment.

| Control or output | Meaning |
| --- | --- |
| SW2 = 0 / 1 | Select direct-mapped / two-way cache results |
| SW1:0 = 00, 01, 10, 11 | Select hits, misses, service cycles or completed responses, respectively |
| Four-digit display | Selected result, in hexadecimal |
| LED15 | Sticky returned-data error for the selected cache |
| LED14 | Selected cache completed the trace |
| LED13 | Last response was a hit |
| LED7:0 | Low byte of the last returned word |
| Center button | Reset both caches and rerun from cold state |

Run `python scripts/export_project.py --lab 14` from the student directory, enter the printed project folder, then follow the setup guide to build and program it. Press and release the center button after programming. For each cache, record the done/error indicators, completed-response count, hits, misses and service cycles. Compare those results with the hand trace and required simulation. Reset and repeat to show that both caches start cold.

A clear error LED checks returned values only; a faulty lookup can still return correct data by taking unnecessary misses. Check the hit/miss and service counters as well, and retain the required direct lookup, reset and backpressure tests. The required assessment remains the simulation comparison. Functional adapter simulation does not establish place-and-route timing or physical board operation; record implementation and hardware evidence separately.

## Results and questions

| Metric | Direct mapped | Two way | Definition/evidence |
| --- | --- | --- | --- |
| Hits / misses | | | Accepted requests |
| Service cycles | | | Acceptance plus refill cycles |
| Elapsed cycles | | | Includes testbench holding/gaps |
| Hit and miss latency to validity | | | Measured from E0 |
| Trace data matches independent values | | | |
| Reset causes a cold first access | | | |

Calculate miss rate and average service cycles per request from your measured counters. Explain why the latter equals `1 + miss_rate×3` under this particular model. Do not present it as a measured nanosecond access time or as CPU CPI. How would a longer line help a contiguous traversal? When might it waste bandwidth? What additional mechanisms would a real write-back cache need? Why does equal data capacity not imply equal metadata or comparator cost?

## Submission, checkoff and rubric

Submit the lookup changes, completed prediction table, full checker transcript, one hit/miss waveform, one extra independent case and 150–250 words interpreting the comparison. Include tool version, source revision and any AI suggestion plus the test used to check it.

The TA asks you to decompose a new address, identify a valid-tag false-hit risk, explain the replacement of a competing line, and distinguish service cycles from stalled output time. Scoring is 3 points address/contract reasoning, 4 correctness and independent tests, 2 reproducible experiment, 1 explanation/reproducibility. Optional work includes a separate trace-order or line-size exploration. A complete refill/write-back controller or coherent multicore build is not required in ECE 260.
