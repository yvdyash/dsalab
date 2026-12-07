// Each example divides the stored residue 1 by 2 under a known prime.
export const inverseSnippets = {
  cpp: {
    name: "C++17",
    note: "Use long long for products under 10⁹ + 7. Normalize negative residues with (x % m + m) % m.",
    fermat: `long long powMod(long long a, long long exponent, long long mod) {
    long long result = 1;
    while (exponent > 0) {
        if (exponent % 2) result = result * a % mod;
        a = a * a % mod;
        exponent /= 2;
    }
    return result;
}

// Inside solve(). MOD is prime and 2 is nonzero modulo MOD.
constexpr long long MOD = 1000000007;
long long inv = powMod(2, MOD - 2, MOD);
long long answer = 1LL * inv % MOD;  // 500000004`,
    euclid: `long long inverseEuclid(long long a, long long m) {
    long long r = m, nextR = (a % m + m) % m;
    long long t = 0, nextT = 1;
    while (nextR != 0) {
        long long q = r / nextR;
        long long rest = r % nextR;
        long long coefficient = t - q * nextT;
        r = nextR; nextR = rest;
        t = nextT; nextT = coefficient;
    }
    return r == 1 ? (t % m + m) % m : -1;
}

// Inside solve(). 5 has an inverse modulo 12.
long long inv = inverseEuclid(5, 12);
if (inv != -1) {
    long long answer = 7LL * inv % 12;  // 11
}`,
  },
  python: {
    name: "Python",
    note: "Python integers handle large products, and % already returns a nonnegative residue for a positive modulus.",
    fermat: `MOD = 10**9 + 7
denominator = 2
if denominator % MOD != 0:
    inverse = pow(denominator, MOD - 2, MOD)
    answer = 1 * inverse % MOD  # 500000004`,
    euclid: `def inverse_euclid(a, m):
    r, next_r = m, a % m
    t, next_t = 0, 1
    while next_r:
        q = r // next_r
        r, next_r = next_r, r % next_r
        t, next_t = next_t, t - q * next_t
    return t % m if r == 1 else None

inverse = inverse_euclid(5, 12)
if inverse is not None:
    answer = 7 * inverse % 12  # 11

# Python 3.8+ also provides pow(5, -1, 12).
# It raises ValueError if there is no inverse.`,
  },
  java: {
    name: "Java",
    note: "Use long for products and Math.floorMod for negative residues. BigInteger also offers modPow and modInverse.",
    fermat: `static long powMod(long a, long exponent, long mod) {
    long result = 1;
    while (exponent > 0) {
        if (exponent % 2 == 1) result = result * a % mod;
        a = a * a % mod;
        exponent /= 2;
    }
    return result;
}

// Inside main(). MOD is prime and 2 is nonzero modulo MOD.
long mod = 1_000_000_007L;
long inverse = powMod(2, mod - 2, mod);
long answer = 1L * inverse % mod;  // 500000004`,
    euclid: `static long inverseEuclid(long a, long m) {
    long r = m, nextR = Math.floorMod(a, m);
    long t = 0, nextT = 1;
    while (nextR != 0) {
        long q = r / nextR;
        long rest = r % nextR;
        long coefficient = t - q * nextT;
        r = nextR; nextR = rest;
        t = nextT; nextT = coefficient;
    }
    return r == 1 ? Math.floorMod(t, m) : -1;
}

// Inside main(). 5 has an inverse modulo 12.
long inverse = inverseEuclid(5, 12);
if (inverse != -1) {
    long answer = 7L * inverse % 12;  // 11
}`,
  },
};
