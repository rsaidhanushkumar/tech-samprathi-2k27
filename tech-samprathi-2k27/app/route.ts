
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "Server configuration is incomplete." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const form = await request.formData();

    const fields = [
      "leader_name",
      "leader_email",
      "leader_phone",
      "college_name",
      "paper_title",
      "utr",
    ];

    const values: Record<string, string> = {};

    for (const field of fields) {
      values[field] = String(form.get(field) || "").trim();

      if (!values[field]) {
        return NextResponse.json(
          { error: `Please enter ${field.replaceAll("_", " ")}.` },
          { status: 400 }
        );
      }
    }

    const file = form.get("payment_screenshot");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please attach your payment screenshot." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Screenshot must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const { data: row, error: insertError } = await supabase
      .from("registrations")
      .insert({
        leader_name: values.leader_name,
        leader_email: values.leader_email,
        leader_phone: values.leader_phone,
        college_name: values.college_name,
        paper_title: values.paper_title,
        member2_name: String(form.get("member2_name") || "").trim() || null,
        member2_email: String(form.get("member2_email") || "").trim() || null,
        member2_phone: String(form.get("member2_phone") || "").trim() || null,
        utr: values.utr,
        payment_confirmation: true,
      })
      .select("registration_id")
      .single();

    if (insertError) throw insertError;

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${row.registration_id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("payment-screenshots")
      .upload(path, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { error: updateError } = await supabase
      .from("registrations")
      .update({ payment_screenshot_path: path })
      .eq("registration_id", row.registration_id);

    if (updateError) throw updateError;

    return NextResponse.json({
      success: true,
      registration_id: row.registration_id,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Registration failed.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
