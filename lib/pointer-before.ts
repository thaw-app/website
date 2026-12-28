// How far down the window the pointer last was, kept from before a page's own script has
// loaded: a pointer that reached the top edge by then and rests there moves no more, and
// would never be heard. The home's cover reads it when it starts to listen, to bring the
// header out for a pointer already at that edge (components/home/desktop-cover.tsx). It is
// in the first script of every page, as a page reached from another has no script of its own
// run, and it goes on keeping the height, so the cover knows it whenever it starts.
declare global {
  interface Window {
    pointerY?: number;
  }
}

export const pointerScript =
  "addEventListener('pointermove',function(e){" +
  "window.pointerY=e.pointerType==='mouse'?e.clientY:-1},{passive:true});";
