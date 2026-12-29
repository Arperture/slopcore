// Wide-only editorial arrangement, keyed to existing shot starts (bars).
// These are not new cuts: SHOTS and all source offsets stay intact.
// The last chorus deliberately interrupts the dancers for the mouse callback,
// then reconnects with the network and the device chorus of the outro.
export const WIDE = {
  layouts: [
    [0, 'carousel'],
    [17.5, 'thirds'],
    [27.75, 'carousel'],
    [43, 'satellites'],
    [53.75, 'quiet'],
    [61.75, 'thirds'],
    [64.75, 'recall'],
    [66.75, 'network'],
    [72, 'devices'],
    [75.5, 'closing'],
    [78, 'black'],
  ] as const,
};
