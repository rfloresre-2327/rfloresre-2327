// Clase Cuenta
public class Cuenta {
    private double saldo;

    public Cuenta() {
        this.saldo = 0.0;
    }

    public void depositar(double monto) {
        if (monto > 0) {
            saldo += monto;
        }
    }

    public void retirar(double monto) {
        if (monto > saldo) {
            System.out.println("no se puede retirar dicha cantidad, excede el saldo");
        } else if (monto > 0) {
            saldo -= monto;
        }
    }

    public void mostrar() {
        System.out.println("el saldo actual es " + saldo + " Soles");
    }
}

// Clase AplicacionCuenta (Proporcionada en el documento)
public class AplicacionCuenta {
    public static void main(String[] args) {
        Cuenta c1, c2;
        c1 = new Cuenta();
        
        c1.depositar(500);
        c1.mostrar();
        c1.depositar(1000);
        c1.mostrar();
        
        c2 = new Cuenta();
        c2.mostrar();
        c2.retirar(500);
        c2.mostrar();
        c2.depositar(1000);
        c2.mostrar();
        c2.retirar(500);
        c2.mostrar();
    }
}