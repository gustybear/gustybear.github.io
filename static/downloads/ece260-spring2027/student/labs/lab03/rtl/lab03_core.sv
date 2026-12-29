`timescale 1ns/1ps
module lab03_core(input wire fire,armed,door,window,
 output wire alarm,entry_warning);
 // TODO: fire always alarms. An armed open door/window also alarms.
 assign alarm=1'b0;
 // TODO: entry_warning means unarmed with door or window open, even during fire.
 assign entry_warning=1'b0;
endmodule
