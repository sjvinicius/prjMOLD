import { createClient } from "@/utils/supabase/server";
import { createClient as serviceSupabase } from "@/utils/supabase/service";
import { NextResponse } from "next/server";

interface RawOrderItem {
    order_item_id: string;
    plant_id: string;
    base_id: string;
    plant_name: string;
    base_name: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
}

interface RawOrder {
    order_id: string;
    order_nsu: string;
    customer_email: string;
    customer_cpf: string | null;
    cep: string;
    address: string;
    number: string;
    district: string;
    city: string;
    complement: string | null;
    subtotal: number;
    shipping: number;
    total: number;
    payment_status: string;
    statusorder: string;
    infinitepay_capture_method: string | null;
    infinitepay_installments: number | null;
    created_at: string;
    paid_at: string | null;
    order_item?: RawOrderItem[];
}

export async function GET() {
    try {
        const supabase = await createClient();

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Não autenticado.",
                },
                { status: 401 }
            );
        }

        const role = user.app_metadata?.role?.toUpperCase();

        if (role !== "ADMIN" && role !== "MANAGER") {
            return NextResponse.json(
                {
                    success: false,
                    error: "Acesso não autorizado.",
                },
                { status: 403 }
            );
        }

        const { data: orders, error: ordersError } =
            await serviceSupabase
                .schema("scmold")
                .from("order")
                .select(`
                    order_id,
                    order_nsu,
                    customer_email,
                    customer_cpf,

                    cep,
                    address,
                    number,
                    district,
                    city,
                    complement,

                    subtotal,
                    shipping,
                    total,

                    payment_status,
                    statusorder,

                    infinitepay_capture_method,
                    infinitepay_installments,

                    created_at,
                    paid_at,

                    order_item (
                        order_item_id,
                        plant_id,
                        base_id,
                        plant_name,
                        base_name,
                        quantity,
                        unit_price,
                        subtotal
                    )
                `)
                .eq("payment_status", "PAID")
                .order("created_at", {
                    ascending: false,
                });

        if (ordersError) {
            console.error(
                "Admin orders error:",
                ordersError
            );

            return NextResponse.json(
                {
                    success: false,
                    error: "Não foi possível carregar os pedidos.",
                },
                { status: 500 }
            );
        }

        const formattedOrders = ((orders as unknown as RawOrder[]) ?? []).map(
            (order: RawOrder) => ({
                ...order,
                items: order.order_item ?? [],
                order_item: undefined,
            })
        );

        return NextResponse.json({
            success: true,
            orders: formattedOrders,
        });
    } catch (error) {
        console.error(
            "Admin orders route error:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                error: "Erro interno.",
            },
            { status: 500 }
        );
    }
}
