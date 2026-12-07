def inverse_euclid(a, m):
    # t is the coefficient of a in the current remainder.
    r, next_r = m, a % m
    t, next_t = 0, 1
    while next_r:
        q = r // next_r
        r, next_r = next_r, r % next_r
        t, next_t = next_t, t - q * next_t
    return t % m if r == 1 else None


def is_prime(m):
    d = 2
    while d * d <= m:
        if m % d == 0:
            return False
        d += 1
    return m >= 2


a, m, numerator = map(int, input().split())
if not 2 <= m <= 1_000_000_007:
    raise ValueError("Use a modulus from 2 through 1,000,000,007.")
inverse = inverse_euclid(a, m)
print("Euclid:", inverse if inverse is not None else "no inverse")
if is_prime(m) and a % m:
    print("Fermat:", pow(a, m - 2, m))  # Modular exponentiation
else:
    print("Fermat: requires a prime modulus and a nonzero residue")
if inverse is not None:
    print("Modular quotient:", numerator * inverse % m)
