import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int n = input.nextInt();
        if (n < 0 || n > 45) throw new IllegalArgumentException("n must be 0–45");
        long[] ways = new long[n + 1];
        ways[0] = 1;
        if (n >= 1) ways[1] = 1;
        for (int stair = 2; stair <= n; stair++)
            ways[stair] = ways[stair - 1] + ways[stair - 2];
        System.out.println(ways[n]);
    }
}
