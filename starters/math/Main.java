import java.util.Scanner;

public class Main {
    // Returns the inverse in [0, m), or -1 if it does not exist.
    static long inverseEuclid(long a, long m) {
        long r = m, nextR = Math.floorMod(a, m), t = 0, nextT = 1;
        while (nextR != 0) {
            long q = r / nextR;
            long remainder = r % nextR;
            long coefficient = t - q * nextT;
            r = nextR;
            nextR = remainder;
            t = nextT;
            nextT = coefficient;
        }
        return r == 1 ? Math.floorMod(t, m) : -1;
    }

    static long powerMod(long base, long exponent, long m) {
        long result = 1;
        while (exponent > 0) {
            if (exponent % 2 == 1) result = result * base % m;
            base = base * base % m;
            exponent /= 2;
        }
        return result;
    }

    static boolean isPrime(long m) {
        for (long d = 2; d * d <= m; d++)
            if (m % d == 0) return false;
        return m >= 2;
    }

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        long a = input.nextLong(), m = input.nextLong(), numerator = input.nextLong();
        if (m < 2 || m > 1_000_000_007L) throw new IllegalArgumentException("Modulus out of range");
        long inverse = inverseEuclid(a, m);
        System.out.println("Euclid: " + (inverse == -1 ? "no inverse" : Long.toString(inverse)));
        if (isPrime(m) && Math.floorMod(a, m) != 0)
            System.out.println("Fermat: " + powerMod(Math.floorMod(a, m), m - 2, m));
        else
            System.out.println("Fermat: requires a prime modulus and a nonzero residue");
        if (inverse != -1)
            System.out.println("Modular quotient: " + Math.floorMod(numerator, m) * inverse % m);
    }
}
