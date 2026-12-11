import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int n = input.nextInt();
        if (n < 0 || n > 92) throw new IllegalArgumentException("n must be 0–92");
        long[] value = new long[n + 1];
        if (n >= 1) value[1] = 1;
        for (int i = 2; i <= n; i++) value[i] = value[i - 1] + value[i - 2];
        System.out.println(value[n]);
    }
}
