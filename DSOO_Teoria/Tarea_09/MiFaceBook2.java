class Contacto {
    private String nombre;
    private int edad;
    private String estadoCivil;
    public void setNombre(String n) {
        this.nombre = n;
    }
    public void setEdad(int e) {
        this.edad = e;
    }
    public void setEstadoCivil(String ec) {
        this.estadoCivil = ec;
    }
    public String getNombre() {
        return nombre;
    }
    public int getEdad() {
        return edad;
    }
    public String getEstadoCivil() {
        return estadoCivil;
    }
}

public class Comentario {
    private String comentario;
    private String status;

    public Comentario() {
        this.comentario = "";
        this.status = "";
    }

    public void setComentario(String comentario) {
        this.comentario = comentario;
    }

    public String getComentario() {
        return comentario;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getStatus() {
        return status;
    }
}

public class MiFaceBook2 {
    public static void main(String[] args) {
        Contacto c1;
        Comentario com1;
        
        c1 = new Contacto();
        c1.setNombre("Sofia");
        c1.setEdad(18);
        
        com1 = new Comentario();
        com1.setComentario("En el cine");
        com1.setStatus("publico");
        
        System.out.println(c1.getNombre() + " puso un comentario:");
        System.out.println(com1.getComentario());
    }
}