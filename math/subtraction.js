export function subtractionTable(pile, moves) {
  if (!Number.isInteger(pile) || pile < 0 || pile > 60)
    throw Error("Choose a whole pile size from 0 to 60.");
  if (
    moves.length < 1 ||
    moves.length > 8 ||
    new Set(moves).size !== moves.length ||
    moves.some((move) => !Number.isInteger(move) || move < 1 || move > 60)
  ) {
    throw Error("Enter 1–8 distinct whole moves from 1 to 60.");
  }
  const sorted = [...moves].sort((a, b) => a - b);
  const rows = [];
  for (let stones = 0; stones <= pile; stones++) {
    const options = sorted
      .filter((move) => move <= stones)
      .map((move) => ({
        move,
        next: stones - move,
        wins: !rows[stones - move].winning,
      }));
    const winningMove = options.find((option) => option.wins);
    rows.push({
      stones,
      options,
      winning: !!winningMove,
      best: winningMove?.move ?? options[0]?.move,
    });
  }
  return rows;
}
