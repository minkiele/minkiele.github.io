# Anagrammator

Get anagrams for the provided input.

I finally solved the problem of the pagination. The generator works recursively, so the easiest thing is to paginate the final list.
Unfortunately it's not realistic unless you cap your input to **7 letters** which gives you a total of 2520 anagrams (7!).

The breakthrough came when I realized that I can anticipate how many anagrams are produced on a substring
without actually generating them and this gave me the ability to skip the generation of the anagrams outside
desired ranges. Now it generates and renders 1000 anagrams at a time which is a piece of cake for modern devices.
